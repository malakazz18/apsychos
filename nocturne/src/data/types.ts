export const reasons = ["No time", "Burnout", "Lost confidence", "Missing equipment", "Life changes", "Other"] as const;
export type StopReason = typeof reasons[number];

export interface HobbyTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface HobbyFolder {
  id: string;
  name: string;
  stopped: string;
  reason: StopReason;
  description: string;
  createdAt: string;
  retired: boolean;
  tasks: HobbyTask[];
}
