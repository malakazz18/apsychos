import { useState } from "react";
import type { HobbyTask } from "../../../data/types";
import { appendStep } from "../../../data/folderEntries";

interface Props {
  goalId: string;
  tasks: HobbyTask[];
  onChange: (tasks: HobbyTask[]) => void;
}

export default function TaskList({ tasks, goalId, onChange }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  function submit(event: React.SubmitEvent<HTMLFormElement>, id?: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const title = String(new FormData(form).get("title") ?? "").trim();
    if (!title) return;
    if (id) {
      onChange(tasks.map(task => task.id === id ? { ...task, title } : task));
      setEditing(null);
    } else {
      onChange(appendStep(tasks, goalId, title));
      form.reset();
    }
  }
  return <>
    <ul>{tasks.map(task => <li key={task.id}>
      {editing === task.id ? <form onSubmit={event => submit(event, task.id)}>
        <label>Edit step<input autoFocus name="title" required pattern=".*\S.*" defaultValue={task.title} /></label>
        <button>Save</button><button data-sound="back" type="button" onClick={() => setEditing(null)}>Cancel</button>
      </form> : <>
        <label className="check"><input type="checkbox" checked={task.completed} onChange={() =>
          onChange(tasks.map(item => item.id === task.id ? { ...item, completed: !item.completed } : item))} />
          {task.title}</label>
        <button aria-label={'Edit ' + task.title} onClick={() => setEditing(task.id)}>Edit</button>
        <button aria-label={'Delete ' + task.title} onClick={() => { if (window.confirm(`Remove “${task.title}” from this goal?`)) onChange(tasks.filter(item => item.id !== task.id)); }}>Delete</button>
      </>}
    </li>)}</ul>
    <form onSubmit={event => submit(event)}>
      <label>New step<input required pattern=".*\S.*" name="title" /></label><button>Add step</button>
    </form>
  </>;
}
