import { GoogleGenerativeAI } from "@google/generative-ai";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createLocalBtkitReply, createUniversityPrompt } from "../server/btkitPrompt.js";
import { requirePost } from "../server/http.js";
import { getPrisma } from "../server/prisma.js";

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
const fallbackModelName = process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-lite-latest";
const maxOutputTokens = Number(process.env.GEMINI_MAX_OUTPUT_TOKENS || 1536);
const geminiStrategy = process.env.GEMINI_STRATEGY || "local-first";
const responseCacheTtlMs = Number(process.env.RESPONSE_CACHE_TTL_MS || 1000 * 60 * 60);
const responseCacheMaxEntries = Number(process.env.RESPONSE_CACHE_MAX_ENTRIES || 500);
const geminiMaxCallsPerHour = Number(process.env.GEMINI_MAX_CALLS_PER_HOUR || 30);
const geminiQuotaCooldownMs = Number(process.env.GEMINI_QUOTA_COOLDOWN_MS || 1000 * 60 * 15);
const maxMessageChars = Number(process.env.MAX_MESSAGE_CHARS || 1200);
const dbWriteTimeoutMs = Number(process.env.DB_WRITE_TIMEOUT_MS || process.env.DB_TIMEOUT_MS || 1200);
const streamChunkSize = Math.min(48, Math.max(12, Number(process.env.STREAM_CHUNK_SIZE || 32)));
const streamChunkDelayMs = Math.min(60, Math.max(10, Number(process.env.STREAM_CHUNK_DELAY_MS || 18)));
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

type AnswerSource = "cache" | "local" | "gemini";

type CachedAnswer = {
  answer: string;
  answerSource: AnswerSource;
  createdAt: number;
};

type LocalAssessment = {
  answer: string;
  confidence: number;
  isKnownBtkitAnswer: boolean;
  reason: string;
};

const responseCache = new Map<string, CachedAnswer>();
const geminiCallTimestamps: number[] = [];
let geminiCooldownUntil = 0;

function describeErrorForLog(error: unknown) {
  if (!error || typeof error !== "object") return "UnknownError";

  const errorLike = error as { name?: string; status?: number };
  const name = errorLike.name || "Error";
  return errorLike.status ? `${name} status=${errorLike.status}` : name;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string) {
  if (timeoutMs <= 0) return promise;

  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<T>((_, reject) => {
    timeout = setTimeout(() => reject(new Error(`${label} timed out`)), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeout) clearTimeout(timeout);
  });
}

const createFallbackMessage = (message: string, sender: "user" | "bot") => ({
  id: `local-${sender}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  message,
  sender,
  createdAt: new Date().toISOString(),
});

function normalizeCacheKey(message: string) {
  return message
    .toLowerCase()
    .replace(/[^\w\s.+/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCachedAnswer(message: string) {
  const key = normalizeCacheKey(message);
  const cached = responseCache.get(key);

  if (!cached) return null;

  if (Date.now() - cached.createdAt > responseCacheTtlMs) {
    responseCache.delete(key);
    return null;
  }

  return cached;
}

function setCachedAnswer(message: string, answer: string, answerSource: AnswerSource) {
  const key = normalizeCacheKey(message);
  if (!key) return;

  responseCache.set(key, {
    answer,
    answerSource,
    createdAt: Date.now(),
  });

  while (responseCache.size > responseCacheMaxEntries) {
    const oldestKey = responseCache.keys().next().value;
    if (!oldestKey) break;
    responseCache.delete(oldestKey);
  }
}

function assessLocalAnswer(message: string): LocalAssessment {
  const answer = sanitizeBotReply(createLocalBtkitReply(message));
  const lower = answer.toLowerCase();
  const isGenericMiss = lower.startsWith("i could not find that detail");

  if (isGenericMiss) {
    return {
      answer,
      confidence: 0.35,
      isKnownBtkitAnswer: false,
      reason: "generic-local-miss",
    };
  }

  return {
    answer,
    confidence: 0.95,
    isKnownBtkitAnswer: true,
    reason: "matched-local-knowledge",
  };
}

function pruneGeminiWindow(now = Date.now()) {
  const oneHourAgo = now - 1000 * 60 * 60;
  while (geminiCallTimestamps.length && geminiCallTimestamps[0] < oneHourAgo) {
    geminiCallTimestamps.shift();
  }
}

function canCallGemini() {
  const now = Date.now();
  if (now < geminiCooldownUntil) return false;
  pruneGeminiWindow(now);
  return geminiCallTimestamps.length < geminiMaxCallsPerHour;
}

function recordGeminiCall() {
  geminiCallTimestamps.push(Date.now());
}

function markGeminiCooldown(error: unknown) {
  const status = (error as { status?: number })?.status;
  if (status !== 429) return;

  geminiCooldownUntil = Date.now() + geminiQuotaCooldownMs;
}

function shouldUseGemini(local: LocalAssessment) {
  if (!apiKey) return false;
  if (geminiStrategy === "off") return false;
  if (geminiStrategy === "always") return canCallGemini();
  if (geminiStrategy === "assist") return !local.isKnownBtkitAnswer && canCallGemini();

  return local.confidence < 0.7 && canCallGemini();
}

async function saveChatMessage(message: string, sender: "user" | "bot") {
  try {
    const prisma = await getPrisma();
    return await withTimeout(
      prisma.chat.create({
        data: {
          message,
          sender,
        },
      }),
      dbWriteTimeoutMs,
      "Chat database write",
    );
  } catch (error: any) {
    console.warn(`[DB Fallback] Chat database save skipped for ${sender}: ${describeErrorForLog(error)}`);
    return createFallbackMessage(message, sender);
  }
}

function writeSse(res: VercelResponse, event: string, data: unknown) {
  const streamRes = res as unknown as {
    flush?: () => void;
    write: (chunk: string) => void;
  };

  streamRes.write(`event: ${event}\n`);
  streamRes.write(`data: ${JSON.stringify(data)}\n\n`);
  streamRes.flush?.();
}

function flushSseHeaders(res: VercelResponse) {
  const streamRes = res as unknown as {
    flushHeaders?: () => void;
  };

  streamRes.flushHeaders?.();
}

function endSse(res: VercelResponse) {
  const streamRes = res as unknown as {
    end: () => void;
  };

  streamRes.end();
}

function sanitizeBotReply(reply: string) {
  const lines = reply
    .replace(/\r\n/g, "\n")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/(^|\n)\s*\*\s+/g, "$1- ")
    .split("\n");

  const compacted = lines.filter((line, index) => {
    if (line.trim()) return true;
    const previous = lines[index - 1]?.trim();
    const next = lines[index + 1]?.trim();
    return !(previous?.startsWith("|") && next?.startsWith("|"));
  });

  return compacted
    .join("\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sanitizeStreamChunk(chunk: string) {
  return chunk
    .replace(/(^|\n)\s*\*\s+/g, "$1- ")
    .replace(/\*\*/g, "")
    .replace(/\*/g, "");
}

async function streamReply(res: VercelResponse, reply: string) {
  const chunks = [];
  for (let index = 0; index < reply.length; index += streamChunkSize) {
    chunks.push(reply.slice(index, index + streamChunkSize));
  }

  for (const chunk of chunks.length ? chunks : [reply]) {
    writeSse(res, "token", { text: chunk });
    if (streamChunkDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, streamChunkDelayMs));
    }
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requirePost(req, res)) return;

  try {
    const message = String(req.body?.message || "").trim();
    const wantsStream = Boolean(req.body?.stream);

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (message.length > maxMessageChars) {
      return res.status(413).json({ error: `Message is too long. Keep it under ${maxMessageChars} characters.` });
    }

    const userMessage = await saveChatMessage(message, "user");

    let botReply = "";
    let usedFallback = true;
    let answerSource: AnswerSource = "local";
    let cacheHit = false;
    let localConfidence = 0;
    let streamedReply = false;
    let localAssessment: LocalAssessment | null = null;
    const getLocalAssessment = () => {
      localAssessment ??= assessLocalAnswer(message);
      return localAssessment;
    };

    if (wantsStream) {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Vary", "Accept");
      res.setHeader("X-Accel-Buffering", "no");
      flushSseHeaders(res);
      writeSse(res, "meta", { userMessage });
    }

    const cached = getCachedAnswer(message);

    if (cached) {
      botReply = cached.answer;
      answerSource = "cache";
      cacheHit = true;
      usedFallback = cached.answerSource !== "gemini";
    } else {
      const local = getLocalAssessment();
      localConfidence = local.confidence;

      if (!shouldUseGemini(local)) {
        botReply = local.answer;
        answerSource = "local";
        usedFallback = true;
      }
    }

    if (!botReply && genAI) {
      try {
        const local = getLocalAssessment();
        localConfidence = local.confidence;
        const prompt = createUniversityPrompt(message, local.answer);
        const modelCandidates = Array.from(new Set([modelName, fallbackModelName, "gemini-flash-lite-latest"].filter(Boolean)));
        let lastGeminiError: unknown;

        for (const candidate of modelCandidates) {
          if (!canCallGemini()) break;

          try {
            const model = genAI.getGenerativeModel({
              generationConfig: {
                maxOutputTokens,
                temperature: 0.2,
              },
              model: candidate,
            });

            recordGeminiCall();
            if (wantsStream) {
              const result = await model.generateContentStream(prompt);
              let streamedRawReply = "";

              for await (const chunk of result.stream) {
                const text = chunk.text();
                if (!text) continue;

                streamedRawReply += text;
                const visibleText = sanitizeStreamChunk(text);
                if (visibleText) {
                  streamedReply = true;
                  writeSse(res, "token", { text: visibleText });
                }
              }

              botReply = sanitizeBotReply(streamedRawReply || (await result.response).text());
            } else {
              const result = await model.generateContent(prompt);
              botReply = sanitizeBotReply(result.response.text());
            }

            answerSource = "gemini";
            usedFallback = false;
            break;
          } catch (error) {
            lastGeminiError = error;
            markGeminiCooldown(error);
          }
        }

        if (!botReply && lastGeminiError) {
          throw lastGeminiError;
        }

      } catch (error) {
        usedFallback = true;
        console.warn(`Gemini unavailable; using local BTKIT reply: ${describeErrorForLog(error)}`);
      }
    }

    if (!botReply) {
      const local = getLocalAssessment();
      botReply = local.answer;
      localConfidence = local.confidence;
      answerSource = "local";
      usedFallback = true;
    } else {
      botReply = sanitizeBotReply(botReply);
    }

    if (!cacheHit) {
      setCachedAnswer(message, botReply, answerSource);
    }

    if (wantsStream && !streamedReply) {
      await streamReply(res, botReply);
    }

    const botMessage = await saveChatMessage(botReply, "bot");

    if (wantsStream) {
      writeSse(res, "done", {
        botMessage,
        success: true,
        usedFallback,
        answerSource,
        cacheHit,
        localConfidence,
      });
      endSse(res);
      return;
    }

    return res.status(200).json({
      success: true,
      usedFallback,
      answerSource,
      cacheHit,
      localConfidence,
      userMessage,
      botMessage,
    });
  } catch (error: any) {
    console.error(`Error in chat handler: ${describeErrorForLog(error)}`);
    return res.status(500).json({ error: "Something went wrong" });
  }
}
