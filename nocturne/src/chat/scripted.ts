import { dialogue } from "../data/room.ts";
import type { ChatContext, ChatReply } from "./types";

export const chips = ["I have 5 minutes", "I miss it", "I don't know where to start", "I'm tired today"];

const responses = [
  { match: /\b(5|five) minutes?\b/i, step: "Spend five minutes trying one familiar thing." },
  { match: /where to start|small step|first step/i, step: "Set out one thing you could use for two minutes." },
  { match: /\b(tired|exhausted)\b/i, reply: "We can sit here for a moment. The work can wait." },
  { match: /\bmiss\b/i, reply: "Some things leave a little space behind them. What part comes back to you?" },
];

export function scriptedReply(text: string, context: ChatContext): ChatReply {
  if (/\b(i remember|i used to|my favorite memory|my favourite memory)\b/i.test(text)) {
    return { reply: context.hobbyName ? "I can keep those words in your memory shrine." : "I'm glad you brought that moment here.",
      action: context.hobbyName ? { type: "add_memory", text } : null };
  }
  const line = responses.find(entry => entry.match.test(text));
  if (line?.step) {
    if (!context.hobbyName) return { reply: "Open a hobby and we can find a small place to begin.", action: null };
    return { reply: dialogue.start + " " + line.step, action: { type: "add_step", title: line.step } };
  }
  return { reply: line?.reply ?? "I'm listening. What part of it is on your mind?", action: null };
}
