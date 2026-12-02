import type { ChatReply } from "./types.ts";

const phrases = [
  /\b(?:kill|hurt|harm) myself\b/, /\bwant to die\b/, /\bend (?:it all|my life)\b/,
  /\bsuicid(?:e|al|er)\b/, /\bme tuer\b/, /\benvie de mourir\b/,
  /\bme faire du mal\b/, /\bje veux mourir\b/,
];

export function detectCrisis(text: string) {
  const words = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return phrases.some(phrase => phrase.test(words));
}

export const crisisReply: ChatReply = {
  reply: "I'm really glad you told me. This is bigger than a hobby, and you deserve a real person right now. If you might act on these thoughts, please contact your local emergency number or a crisis line. findahelpline.com lists free lines by country (in the US: call or text 988). I'm still here.",
  action: null, crisis: true,
};
