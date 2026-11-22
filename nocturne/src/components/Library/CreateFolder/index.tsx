import { reasons, type HobbyFolder } from "../../../data/types";
import { firstTask } from "../../../data/archive";

export default function CreateFolder({ onCreate }: { onCreate: (folder: HobbyFolder) => void }) {
  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    const name = field("name");
    const stopped = field("stopped");
    const reason = reasons.find(value => value === field("reason"));
    const description = field("activity");
    if (!name || !stopped || !reason) return;
    const goalId = crypto.randomUUID();
    const suggestion = firstTask(reason, name, description);
    onCreate({
      id: crypto.randomUUID(), name, stopped, reason, description,
      createdAt: new Date().toISOString(), retired: false,
      goals: [{ id: goalId, name: "First steps", description: "" }],
      notes: "", memory: "", suggestion, sessions: [], timer: { elapsed: 0, startedAt: null },
      tasks: [{ id: crypto.randomUUID(), goalId, title: suggestion, completed: false }],
    });
  }
  return <form className="panel" onSubmit={submit}>
    <h2>Bring a hobby back</h2>
    <label>Hobby name<input name="name" required pattern=".*\S.*" /></label>
    <label>About when did you stop?<input name="stopped" required pattern=".*\S.*" placeholder="Around last winter" /></label>
    <label>Why did you stop?<select name="reason" required defaultValue="">
      <option value="" disabled>Choose a reason</option>
      {reasons.map(reason => <option key={reason}>{reason}</option>)}
    </select></label>
    <label>Where did you leave off? (optional)<input name="activity" placeholder="A half-finished charcoal portrait" /></label>
    <button>Create folder</button>
  </form>;
}
