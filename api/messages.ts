import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireGet } from "../server/http.js";
import { getPrisma } from "../server/prisma.js";

const dbReadTimeoutMs = Number(process.env.DB_READ_TIMEOUT_MS || process.env.DB_TIMEOUT_MS || 1200);
const maxHistoryMessages = Number(process.env.MAX_HISTORY_MESSAGES || 50);

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string) {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<T>((_, reject) => {
    timeout = setTimeout(() => reject(new Error(`${label} timed out`)), timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeout) clearTimeout(timeout);
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireGet(req, res)) return;

  try {
    const prisma = await getPrisma();
    const messages = await withTimeout<unknown[]>(
      prisma.chat.findMany({
        orderBy: { createdAt: "desc" },
        take: maxHistoryMessages,
      }),
      dbReadTimeoutMs,
      "Chat history read",
    );

    return res.status(200).json(messages.slice().reverse());
  } catch (error: any) {
    console.warn("[DB Fallback] Chat history unavailable (Database unreachable)");
    return res.status(200).json([]);
  }
}
