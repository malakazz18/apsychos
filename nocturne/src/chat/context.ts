import { progress } from "../data/archive";
import type { HobbyFolder } from "../data/types";
import type { ChatContext } from "./types";

export function chatContext(folder?: HobbyFolder): ChatContext {
  if (!folder) return { hobbyName: null, progressPct: null, stepsDone: null, stepsTotal: null };
  const { total, completed, normalized } = progress([folder]);
  return {
    hobbyName: folder.name.slice(0, 80), progressPct: Math.round(100 * normalized),
    stepsDone: completed, stepsTotal: total,
    tonightTask: folder.tasks.find(task => !task.completed)?.title.slice(0, 80) ?? null,
  };
}
