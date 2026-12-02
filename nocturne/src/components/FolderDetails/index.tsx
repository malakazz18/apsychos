import { useState } from "react";
import { reasons, type HobbyFolder, type Goal } from "../../data/types";
import TaskList from "./TaskList";
import Progress from "./Progress";
import { dialogue } from "../../data/room";
import Shrine from "./Shrine";
import Journal from "./Journal";

interface Props {
  folder: HobbyFolder;
  onChange: (folder: HobbyFolder) => void;
  onRetire: (farewell?: string) => void;
  onDelete: () => void;
  onBack: () => void;
}

export default function FolderDetails({ folder, onChange, onRetire, onDelete, onBack }: Props) {
  const [view, show] = useState<"overview" | "goal" | "notes" | "story" | "settings">("overview");
  const [candle, lightCandle] = useState(false);
  const [id, select] = useState(folder.goals[0]?.id);
  const [editor, edit] = useState<"new" | "edit" | null>(null);
  const goal = folder.goals.find(g => g.id === id);
  const tasks = folder.tasks.filter(t => t.goalId === id);
  const tonight = folder.tasks.find(t => !t.completed);
  function openGoal(goal: Goal) {
    select(goal.id); show("goal"); edit(null);
  }
  function saveGoal(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = { id: editor === "edit" && goal ? goal.id : crypto.randomUUID(),
      name: String(data.get("name")).trim(), description: String(data.get("description")).trim() };
    if (!value.name) return;
    onChange({ ...folder, goals: editor === "edit" ? folder.goals.map(g => g.id === value.id ? value : g) : [...folder.goals, value] });
    openGoal(value);
  }
  const section = (next: typeof view) => { show(next); edit(null); lightCandle(false); };
  return <article className="workspace">
    <nav className="folio-nav" aria-label="Hobby navigation"><h2>{folder.name}</h2>
      <button aria-current={view === "overview" ? "page" : undefined} onClick={() => section("overview")}>Overview</button>
      <button aria-current={view === "goal" ? "page" : undefined} onClick={() => section("goal")}>Goals &amp; Steps</button>
      <button aria-current={view === "notes" ? "page" : undefined} onClick={() => section("notes")}>Notes</button>
      <button aria-current={view === "story" ? "page" : undefined} onClick={() => section("story")}>Memories</button>
      <button aria-current={view === "settings" ? "page" : undefined} onClick={() => section("settings")}>Settings</button>
      <button data-sound="back" onClick={onBack}>← Back to library</button>
    </nav>
    <section className="folio-sheet">
      {view === "overview" && <><h2>Overview</h2><p>{dialogue.welcome(folder.name, folder.missed)}</p><section className="tonight"><h3>Tonight’s task</h3>
        <p>{tonight?.title ?? (folder.tasks.length ? "Every recorded step is complete." : "Choose a small step to begin.")}</p>
        {tonight && <button data-sound="open-panel" onClick={() => openGoal(folder.goals.find(g => g.id === tonight.goalId)!)}>Open goal</button>}</section>
        <h3>Goals</h3>{folder.goals.map(g => <button className="folder" key={g.id} onClick={() => openGoal(g)}>{g.name}</button>)}</>}
      {view === "goal" && <label>Goals &amp; Steps<select value={goal?.id ?? ""} onChange={e => openGoal(folder.goals.find(g => g.id === e.target.value)!)}>{!goal && <option value="">Choose a goal</option>}{folder.goals.map(g => <option value={g.id} key={g.id}>{g.name}</option>)}</select></label>}
      {view === "goal" && goal && <><h2>{goal.name}</h2>{goal.description && <p>{goal.description}</p>}
        <label>{tasks.length ? `${tasks.filter(t => t.completed).length} / ${tasks.length} steps complete` : "Add one small step below."} <progress max={tasks.length || 1} value={tasks.filter(t => t.completed).length} /></label>
        <TaskList key={goal.id} goalId={goal.id} tasks={tasks} onChange={next => onChange({ ...folder,
          tasks: [...folder.tasks.filter(t => t.goalId !== id), ...next] })} />
        <button onClick={() => edit("edit")}>Edit goal</button><button onClick={() => {
          if (!window.confirm(`Delete “${goal.name}” and its steps?`)) return;
          onChange({ ...folder, goals: folder.goals.filter(g => g.id !== id), tasks: folder.tasks.filter(t => t.goalId !== id) }); section("overview");
        }}>Delete goal</button></>}
      {(view === "overview" || view === "goal") && (editor ? <form key={editor + id} onSubmit={saveGoal}>
        <label>Goal name<input autoFocus name="name" required pattern=".*\S.*" defaultValue={editor === "edit" ? goal?.name : ""} /></label>
        <label>Description<textarea name="description" defaultValue={editor === "edit" ? goal?.description : ""} /></label>
        <button>Save goal</button><button data-sound="back" type="button" onClick={() => edit(null)}>Cancel</button></form>
        : <button onClick={() => edit("new")}>{folder.goals.length ? "Create goal" : "Create your first goal"}</button>)}
      {view === "notes" && <><h2>Notes</h2><label>Hobby notebook<textarea value={folder.notes} onChange={e => onChange({ ...folder, notes: e.target.value })} /></label></>}
      {view === "story" && <><Shrine folder={folder} onChange={onChange} /><h2>Comeback story</h2><label>What you miss<textarea value={folder.missed ?? ""} onChange={e => onChange({...folder, missed:e.target.value})} /></label>
        <label>When you stopped<input value={folder.stopped} onChange={e => onChange({ ...folder, stopped: e.target.value })} /></label>
        <label>Why you stopped<select value={folder.reason} onChange={e => onChange({ ...folder, reason: reasons[e.target.selectedIndex] })}>{reasons.map(r => <option key={r}>{r}</option>)}</select></label>
        {([["description","Where you left off"],["suggestion","Suggested first step"],["memory","A written memory"]] as const).map(([key,label]) =>
          <label key={key}>{label}<textarea value={folder[key]} onChange={e => onChange({ ...folder, [key]: e.target.value })} /></label>)}
        <Journal hobby={folder.id} /></>}
      {view === "settings" && <><h2>Settings</h2>{folder.retired
        ? <><p>{folder.farewell}</p><button data-sound="confirm" onClick={() => onRetire()}>Revive hobby</button></>
        : candle ? <form onSubmit={e => {
          e.preventDefault(); onRetire(String(new FormData(e.currentTarget).get("farewell") ?? "").trim());
        }}><p>{dialogue.farewell}</p><label>Farewell note (optional)<textarea name="farewell" defaultValue={folder.farewell} /></label>
        <button>Retire with honors</button><button data-sound="back" type="button" onClick={() => section("settings")}>Keep here</button></form>
        : <button onClick={() => {lightCandle(true);}}>Light a farewell candle</button>}
        <button onClick={onDelete}>Delete hobby permanently</button></>}
    </section>
    <Progress folder={folder} onChange={onChange} />
  </article>;
}
