export const reasons = ["No time", "Burnout", "Lost confidence", "Missing equipment", "Life changes", "Other"] as const;
export type StopReason = typeof reasons[number];

export interface HobbyTask {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
  goalId: string;
}

export interface Reaction { kind: "idle" | "open" | "tilt" | "complete" | "celebrate"; serial: number }
export interface Goal { id: string; name: string; description: string }
export interface Session { endedAt: string; duration: number }
export interface Timer { elapsed: number; startedAt: number | null }
export interface HobbyFolder {
  id: string;
  name: string;
  stopped: string;
  reason: StopReason;
  description: string;
  createdAt: string;
  retired: boolean;
  tasks: HobbyTask[];
  goals: Goal[];
  notes: string;
  memory: string;
  suggestion: string;
  sessions: Session[];
  timer: Timer;
}
