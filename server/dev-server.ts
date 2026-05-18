/**
 * Local dev API server - bridges Vite frontend to Vercel-style API handlers.
 * Runs on port 3001; Vite proxies /api/* to it via vite.config.ts.
 */
import fs from "fs";
import http, { IncomingMessage, ServerResponse } from "http";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const PORT = 3001;

function loadLocalEnv() {
  const envPath = path.resolve(rootDir, ".env");
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

loadLocalEnv();

async function runHandler(
  handlerPath: string,
  req: IncomingMessage,
  res: ServerResponse,
  body: string,
) {
  const fileUrl = pathToFileURL(handlerPath).href;
  const mod = await import(fileUrl);
  const handler = mod.default ?? mod;

  const parsedBody = (() => {
    try {
      return body ? JSON.parse(body) : {};
    } catch {
      return {};
    }
  })();

  const vercelReq = Object.assign(Object.create(req), {
    body: parsedBody,
    query: {},
  });

  let statusCode = 200;
  const headers: Record<string, number | string | string[]> = {};
  let headersSent = false;

  const ensureHeaders = (extraHeaders?: Record<string, number | string | string[]>) => {
    if (headersSent) return;
    res.writeHead(statusCode, {
      "Access-Control-Allow-Origin": "*",
      ...headers,
      ...extraHeaders,
    });
    headersSent = true;
  };

  const vercelRes = {
    status(code: number) {
      statusCode = code;
      return vercelRes;
    },
    setHeader(key: string, value: number | string | string[]) {
      headers[key] = value;
      return vercelRes;
    },
    write(chunk: string) {
      ensureHeaders();
      res.write(chunk);
    },
    end() {
      ensureHeaders();
      res.end();
    },
    json(data: unknown) {
      ensureHeaders({
        "Content-Type": "application/json",
      });
      res.end(JSON.stringify(data));
    },
  };

  await handler(vercelReq, vercelRes);
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Origin": "*",
    });
    res.end();
    return;
  }

  let body = "";
  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", async () => {
    const url = req.url?.split("?")[0];

    try {
      if (url === "/api/chat") {
        await runHandler(path.resolve(rootDir, "api/chat.ts"), req, res, body);
        return;
      }

      if (url === "/api/messages") {
        await runHandler(path.resolve(rootDir, "api/messages.ts"), req, res, body);
        return;
      }

      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: `Route ${url} not found` }));
    } catch (err) {
      const errorName = err instanceof Error ? err.name : "UnknownError";
      console.error("[dev-server] error:", errorName);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Internal server error" }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Dev API server running: http://localhost:${PORT}`);
  console.log("   /api/chat     -> POST");
  console.log("   /api/messages -> GET");
});
