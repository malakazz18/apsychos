import type { HobbyFolder } from "../../data/types";
import { progress } from "../../data/archive";
import TaskList from "./TaskList";

interface Props {
  folder: HobbyFolder;
  onChange: (folder: HobbyFolder) => void;
  onRetire: () => void;
  onBack: () => void;
}

export default function FolderDetails({ folder, onChange, onRetire, onBack }: Props) {
  const tonight = folder.tasks.find(task => !task.completed);
  const { completed, total } = progress([folder]);
  return <article>
    <button onClick={onBack}>← Back to {folder.retired ? "retired hobbies" : "my archive"}</button>
    <h2>{folder.name}</h2>
    <dl><dt>When you stopped</dt><dd>{folder.stopped || "Unrecorded"}</dd>
      <dt>Why you stopped</dt><dd>{folder.reason}</dd>
      <dt>Where you left off</dt><dd>{folder.description || "Unrecorded"}</dd></dl>
    <section className="tonight"><h3>Tonight</h3><p>{tonight?.title ?? (total ? "Every recorded step is complete." : "Add a small step when you feel ready.")}</p></section>
    <h3>Steps</h3>
    <label>{completed} of {total} complete <progress value={completed} max={total || 1} /></label>
    <TaskList tasks={folder.tasks} onChange={tasks => onChange({ ...folder, tasks })} />
    {!folder.retired && <button className="secondary" onClick={onRetire}>Retire with honors</button>}
  </article>;
}
