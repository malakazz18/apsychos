import type { HobbyFolder, HobbyTask } from "./types";

export function appendStep(tasks: HobbyTask[], goalId: string, title: string): HobbyTask[] {
  return [...tasks, { id: crypto.randomUUID(), goalId, title, completed: false }];
}

export function appendMemory(folder: HobbyFolder, caption: string, image = ""): HobbyFolder {
  return { ...folder, keepsakes: [...(folder.keepsakes ?? []), { id: crypto.randomUUID(), caption, image }] };
}
