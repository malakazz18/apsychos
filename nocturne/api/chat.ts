import type { IncomingMessage, ServerResponse } from "node:http";
import { crisisReply, detectCrisis } from "../src/chat/crisis.ts";
import { record } from "../src/chat/validation.ts";
import { createLimiter, modelReply, systemPrompt, validRequest } from "../server/chat.ts";

const allow = createLimiter();
export default async function chat(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  const start = Date.now();
  function finish(status: number, data: unknown = {}) {
    res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify(data));
    console.info(JSON.stringify({ status, latency: Date.now() - start }));
  }
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return finish(405); }
  let body: unknown;
  try { body = typeof req.body === "string" ? JSON.parse(req.body) : req.body; }
  catch { return finish(400); }
  if (!validRequest(body)) return finish(400);
  if (body.messages.some(m => m.role === "user" && detectCrisis(m.content))) return finish(200, crisisReply);
  const { AI_API_KEY, AI_MODEL, AI_BASE_URL, DAILY_CAP } = process.env;
  if (!AI_API_KEY || !AI_MODEL || !AI_BASE_URL) return finish(503);
  const cap = Number(DAILY_CAP ?? 300);
  const forwarded = req.headers["x-vercel-forwarded-for"] ?? req.headers["x-forwarded-for"];
  const ip = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "") || req.socket.remoteAddress || "unknown";
  if (!allow(ip, Number.isSafeInteger(cap) && cap >= 0 ? cap : 300)) return finish(429);
  try {
    const upstream = await fetch(AI_BASE_URL.replace(/\/+$/, "") + "/chat/completions", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + AI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ model: AI_MODEL, temperature: 0.7, max_tokens: 200,
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: systemPrompt + "\nContext: " + JSON.stringify(body.context) }, ...body.messages] }),
    });
    if (!upstream.ok) return finish(502);
    const payload: unknown = await upstream.json();
    const first: unknown = record(payload) && Array.isArray(payload.choices) ? payload.choices[0] : null;
    const result = modelReply(record(first) && record(first.message) ? first.message.content : null);
    if (!result || JSON.stringify(result).includes(AI_API_KEY) || result.reply.includes(systemPrompt.slice(0, 60))) return finish(502);
    return finish(200, result);
  } catch { return finish(502); }
}
