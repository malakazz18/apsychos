import type { ChatAction, ChatReply } from "./types.ts";

export function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function onlyKeys(obj: Record<string, unknown>, keys: string[]) {
  return Object.keys(obj).every(key => keys.includes(key));
}
export function shortText(value: unknown, max: number): value is string {
  return typeof value === "string" && !!value.trim() && value.length <= max;
}
export function validAction(value: unknown): value is ChatAction {
  if (value === null) return true;
  if (!record(value)) return false;
  if (value.type === "add_step") return onlyKeys(value, ["type", "title"]) && shortText(value.title, 80);
  return value.type === "add_memory" && onlyKeys(value, ["type", "text"]) && shortText(value.text, 240);
}
export function validReply(value: unknown): value is ChatReply {
  return record(value) && onlyKeys(value, ["reply", "action", "crisis"]) && shortText(value.reply, 300)
    && validAction(value.action) && (value.crisis === undefined || typeof value.crisis === "boolean");
}
