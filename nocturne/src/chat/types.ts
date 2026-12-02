export type ChatContext = {
  hobbyName: string | null;
  progressPct: number | null;
  stepsDone: number | null;
  stepsTotal: number | null;
  tonightTask?: string | null;
};

export type ChatAction = null | { type: "add_step"; title: string } | { type: "add_memory"; text: string };
export type ChatReply = { reply: string; action: ChatAction; crisis?: boolean };
export type ChatMessage = { role: "user" | "assistant"; content: string };
