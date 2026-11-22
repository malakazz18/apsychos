import { reasons, type StopReason, type HobbyTask, type HobbyFolder } from "./types";

export const storageKey = "apsychos.archive.v1";

export function firstTask(reason: StopReason, name: string, activity: string): string {
  const project = activity ? '“' + activity + '”' : name;
  switch (reason) {
    case "No time": return 'Spend five minutes on ' + project + '.';
    case "Burnout": return activity ? 'Revisit ' + project + ' and notice one thing you like.' : 'Revisit one thing you made while exploring ' + name + '.';
    case "Lost confidence": return 'Try one familiar part of ' + project + ' in private.';
    case "Missing equipment": return 'List one supply you need for ' + project + '.';
    case "Life changes": return 'Choose a time and place for five minutes with ' + project + '.';
    case "Other": return 'Write down one tiny next step for ' + project + '.';
  }
}

export function progress(folders: HobbyFolder[]) {
  let total = 0;
  let completed = 0;
  for (const folder of folders) {
    total += folder.tasks.length;
    completed += folder.tasks.filter(task => task.completed).length;
  }
  return { total, completed, normalized: total ? completed / total : 0 };
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function nonblank(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
function validTask(value: unknown): value is HobbyTask {
  return record(value) && nonblank(value.id) && nonblank(value.title) && typeof value.completed === "boolean";
}
function unique<T extends { id: string }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter(item => !seen.has(item.id) && seen.add(item.id));
}

export function readArchive(): HobbyFolder[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(data)) return [];
    const folders: HobbyFolder[] = [];
    for (const item of data as unknown[]) {
      if (!record(item) || !nonblank(item.id) || !nonblank(item.name)) continue;
      folders.push({
        id: item.id, name: item.name,
        stopped: nonblank(item.stopped) ? item.stopped : "",
        reason: reasons.find(reason => reason === item.reason) ?? "Other",
        description: nonblank(item.description) ? item.description : "",
        createdAt: nonblank(item.createdAt) ? item.createdAt : "",
        retired: item.retired === true,
        tasks: Array.isArray(item.tasks) ? unique(item.tasks.filter(validTask)) : [],
      });
    }
    return unique(folders);
  } catch {
    return [];
  }
}
