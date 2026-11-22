import { useState } from "react";
import { reasons, type HobbyFolder, type Goal } from "../../data/types";
import TaskList from "./TaskList";
import Progress from "./Progress";
import Journal from "./Journal";

interface Props {
  folder: HobbyFolder;
  onChange: (folder: HobbyFolder) => void;
  onRetire: () => void;
  onDelete: () => void;
  onBack: () => void;
  onSelectGoal: () => void;
}

export default function FolderDetails({ folder, onChange, onRetire, onDelete, onBack, onSelectGoal }: Props) {
  const [view, show] = useState<"overview" | "goal" | "notes" | "story">("overview");
  const [id, select] = useState(folder.goals[0]?.id);
  const [editor, edit] = useState<"new" | "edit" | null>(null);
  const goal = folder.goals.find(g => g.id === id);
  const tasks = folder.tasks.filter(t => t.goalId === id);
  const tonight = folder.tasks.find(t => !t.completed);
  function openGoal(goal: Goal) {
    select(goal.id); show("goal"); edit(null); onSelectGoal();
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
  const section = (next: typeof view) => { show(next); edit(null); };
  return <article className="workspace">
    <nav className="folio-nav" aria-label="Hobby navigation"><h2>{folder.name}</h2>
      <button onClick={() => section("overview")}>Overview</button>
      <details open><summary>Goals</summary>{folder.goals.map(g => <button key={g.id} aria-pressed={view === "goal" && id === g.id} onClick={() => openGoal(g)}>{g.name}</button>)}</details>
      <button onClick={() => section("notes")}>Notes</button>
      <button onClick={() => section("story")}>Memories / comeback story</button>
      <button onClick={onRetire}>{folder.retired ? "Restore hobby" : "Retire with honors"}</button>
      <button onClick={onDelete}>Delete hobby</button><button onClick={onBack}>← Back to library</button>
    </nav>
    <section className="folio-sheet">
      {view === "overview" && <><h2>Overview</h2><section className="tonight"><h3>Tonight’s task</h3>
        <p>{tonight?.title ?? (folder.tasks.length ? "Every recorded step is complete." : "Choose a small step to begin.")}</p>
        {tonight && <button onClick={() => openGoal(folder.goals.find(g => g.id === tonight.goalId)!)}>Open goal</button>}</section>
        <h3>Goals</h3>{folder.goals.map(g => <button className="folder" key={g.id} onClick={() => openGoal(g)}>{g.name}</button>)}</>}
      {view === "goal" && goal && <><h2>{goal.name}</h2>{goal.description && <p>{goal.description}</p>}
        <label>{tasks.filter(t => t.completed).length} / {tasks.length} steps complete <progress max={tasks.length || 1} value={tasks.filter(t => t.completed).length} /></label>
        <TaskList key={goal.id} goalId={goal.id} tasks={tasks} onChange={next => onChange({ ...folder,
          tasks: [...folder.tasks.filter(t => t.goalId !== id), ...next] })} />
        <button onClick={() => edit("edit")}>Edit goal</button><button onClick={() => {
          if (!window.confirm(`Delete “${goal.name}” and its steps?`)) return;
          onChange({ ...folder, goals: folder.goals.filter(g => g.id !== id), tasks: folder.tasks.filter(t => t.goalId !== id) }); section("overview");
        }}>Delete goal</button></>}
      {(view === "overview" || view === "goal") && (editor ? <form key={editor + id} onSubmit={saveGoal}>
        <label>Goal name<input autoFocus name="name" required pattern=".*\S.*" defaultValue={editor === "edit" ? goal?.name : ""} /></label>
        <label>Description<textarea name="description" defaultValue={editor === "edit" ? goal?.description : ""} /></label>
        <button>Save goal</button><button type="button" onClick={() => edit(null)}>Cancel</button></form>
        : <button onClick={() => edit("new")}>{folder.goals.length ? "Create goal" : "Create your first goal"}</button>)}
      {view === "notes" && <><h2>Notes</h2><label>Hobby notebook<textarea value={folder.notes} onChange={e => onChange({ ...folder, notes: e.target.value })} /></label></>}
      {view === "story" && <><h2>Comeback story</h2>
        <label>When you stopped<input value={folder.stopped} onChange={e => onChange({ ...folder, stopped: e.target.value })} /></label>
        <label>Why you stopped<select value={folder.reason} onChange={e => onChange({ ...folder, reason: reasons[e.target.selectedIndex] })}>{reasons.map(r => <option key={r}>{r}</option>)}</select></label>
        {([["description","Where you left off"],["suggestion","Suggested first step"],["memory","A written memory"]] as const).map(([key,label]) =>
          <label key={key}>{label}<textarea value={folder[key]} onChange={e => onChange({ ...folder, [key]: e.target.value })} /></label>)}
        <Journal hobby={folder.id} /></>}
    </section>
    <Progress folder={folder} onChange={onChange} />
  </article>;
}
