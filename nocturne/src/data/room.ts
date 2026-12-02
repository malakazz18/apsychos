import type { HobbyFolder } from "./types.ts";
import { progress } from "./archive.ts";

export function warmth(folders: HobbyFolder[]) {
  const steps = progress(folders).normalized;
  const visits = folders.reduce((sum, f) => sum + f.sessions.length, 0);
  return steps + (1 - steps) * .45 * visits / (visits + 3);
}

export const dialogue = {
  start: "Even two minutes counts.",
  finish: "You spent a little time here. Your session is saved.",
  farewell: "Your memories will stay in the archive.",
  welcome: (name: string, missed?: string) => missed
    ? `You missed “${missed}.” There’s room for that here.`
    : `Welcome back to ${name}. No rush.`,
};
