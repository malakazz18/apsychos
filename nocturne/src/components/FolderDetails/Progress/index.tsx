import { useEffect, useState } from "react";
import { dialogue } from "../../../data/room";
import { progress } from "../../../data/archive";
import type { HobbyFolder, Timer } from "../../../data/types";

function elapsed(timer: Timer, now: number) {
  return timer.elapsed + (timer.startedAt === null ? 0 : Math.max(0, now - timer.startedAt));
}
function clock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
}

export default function Progress({ folder, onChange }: {folder: HobbyFolder; onChange: (folder: HobbyFolder) => void}) {
  const [line, speak] = useState("");
  const [now, tick] = useState(Date.now);
  const { timer, sessions } = folder;
  useEffect(() => {
    if (timer.startedAt === null) return;
    const interval = window.setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(interval);
  }, [timer.startedAt]);
  const { total, completed, normalized } = progress([folder]);
  const doneGoals = folder.goals.filter(g => {
    const tasks = folder.tasks.filter(t => t.goalId === g.id);
    return tasks.length > 0 && tasks.every(t => t.completed);
  }).length;
  const current = elapsed(timer, now);
  function action(kind: "start" | "pause" | "finish") {
    if (kind !== "pause") speak(dialogue[kind]);
    const time = Date.now();
    tick(time);
    const duration = elapsed(timer, time);
    if (kind === "finish" && duration > 0) {
      onChange({ ...folder, sessions: [...sessions, { endedAt: new Date(time).toISOString(), duration }],
        timer: { elapsed: 0, startedAt: null } });
    } else {
      onChange({ ...folder, timer: { elapsed: duration, startedAt: kind === "start" ? time : null } });
    }
  }
  return <aside className="ledger"><h3>Session ledger</h3>
    <strong className="percent">{Math.round(normalized * 100)}%</strong><progress aria-label="Hobby progress" max={1} value={normalized} />
    <dl><dt>Steps complete</dt><dd>{total ? `${completed} / ${total}` : "Choose a first step"}</dd><dt>Goals complete</dt><dd>{folder.goals.length ? `${doneGoals} / ${folder.goals.length}` : "Room for a first goal"}</dd>
    <dt>Tracked time</dt><dd>{clock(sessions.reduce((sum,s) => sum + s.duration, 0) + current)}</dd>
    <dt>Finished sessions</dt><dd>{sessions.length}</dd></dl>
    {!folder.retired && <><h4>Session timer</h4><output aria-live="off">{clock(current)}</output>
    <div><button onClick={() => action(timer.startedAt === null ? "start" : "pause")}>{timer.startedAt !== null ? "Pause" : timer.elapsed ? "Resume" : "Start"}</button>
    <button data-sound="confirm" disabled={!timer.elapsed && timer.startedAt === null} onClick={() => action("finish")}>Finish session</button></div></>}
  <p role="status">{line}</p></aside>;
}
