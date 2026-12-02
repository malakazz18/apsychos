import { crisisReply, detectCrisis } from "./crisis.ts";
import { scriptedReply } from "./scripted.ts";
import { validReply } from "./validation.ts";
import type { ChatContext, ChatMessage, ChatReply } from "./types.ts";

export async function sendMessage(history: ChatMessage[], context: ChatContext, turn = 1): Promise<ChatReply> {
  const text = history.at(-1)?.content ?? "";
  if (detectCrisis(text)) return crisisReply;
  if (turn === 31) return { reply: "Let's leave a little quiet here. I can still offer familiar small steps.", action: null };
  if (turn > 31) return scriptedReply(text, context);
  // Start a fresh provider conversation after a crisis disclosure.
  const after = history.findLastIndex(m => m.role === "user" && detectCrisis(m.content));
  const messages = history.slice(after < 0 ? 0 : after + 2).slice(-6)
    .map(m => ({ role: m.role, content: m.content.slice(0, 300) }));
  try {
    const response = await fetch("/api/chat", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(9000),
      body: JSON.stringify({ messages, context }),
    });
    if (response.ok) {
      const result: unknown = await response.json();
      if (validReply(result)) return result.crisis ? crisisReply : result;
    }
  } catch { /* The same conversation continues offline. */ }
  return scriptedReply(text, context);
}
