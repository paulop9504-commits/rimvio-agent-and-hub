import http from "node:http";
import type {
  BrowserAutomationAction,
  CreateLiveBrowserSessionRequest,
  PostLiveBrowserActionRequest,
} from "@rimvio/shared";
import {
  closeSession,
  createLiveBrowserSession,
  getLiveBrowserSession,
  getRecording,
  runLiveBrowserAction,
} from "./sessions.js";

const PORT = Number(process.env.PORT ?? 8787);

function readJson<T>(req: http.IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}") as T);
      } catch (e) {
        reject(e);
      }
    });
  });
}

function send(res: http.ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  const path = url.pathname;

  if (req.method === "GET" && path === "/health") {
    send(res, 200, { ok: true, service: "browser-runtime" });
    return;
  }

  if (req.method === "POST" && path === "/sessions") {
    const body = await readJson<CreateLiveBrowserSessionRequest>(req);
    if (!body.url?.trim()) {
      send(res, 400, { ok: false, message: "url required" });
      return;
    }
    const session = await createLiveBrowserSession(body);
    send(res, 200, { ok: true, session });
    return;
  }

  const sessionMatch = path.match(/^\/sessions\/([^/]+)$/);
  if (req.method === "GET" && sessionMatch) {
    const session = await getLiveBrowserSession(sessionMatch[1]!);
    if (!session) {
      send(res, 404, { ok: false, message: "session_not_found" });
      return;
    }
    send(res, 200, { ok: true, session });
    return;
  }

  const actionMatch = path.match(/^\/sessions\/([^/]+)\/actions$/);
  if (req.method === "POST" && actionMatch) {
    const body = await readJson<PostLiveBrowserActionRequest>(req);
    if (!body.action) {
      send(res, 400, { ok: false, message: "action required" });
      return;
    }
    const result = await runLiveBrowserAction(
      actionMatch[1]!,
      body.action as BrowserAutomationAction,
      body.record !== false,
    );
    if (!result) {
      send(res, 404, { ok: false, message: "session_not_found" });
      return;
    }
    send(res, 200, { ok: true, ...result });
    return;
  }

  const recMatch = path.match(/^\/sessions\/([^/]+)\/recording$/);
  if (req.method === "GET" && recMatch) {
    const recording = getRecording(recMatch[1]!);
    if (!recording) {
      send(res, 404, { ok: false, message: "session_not_found" });
      return;
    }
    send(res, 200, { ok: true, recording });
    return;
  }

  const closeMatch = path.match(/^\/sessions\/([^/]+)\/close$/);
  if (req.method === "POST" && closeMatch) {
    await closeSession(closeMatch[1]!);
    send(res, 200, { ok: true });
    return;
  }

  send(res, 404, { ok: false, message: "not_found" });
});

server.listen(PORT, () => {
  console.log(`[browser-runtime] listening on http://127.0.0.1:${PORT}`);
});
