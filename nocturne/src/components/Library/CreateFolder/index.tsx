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
      id: crypto.randomUUID(), name, stopped, reason, description, missed: field("missed"),
      createdAt: new Date().toISOString(), retired: false,
      goals: [{ id: goalId, name: "First steps", description: "" }],
      notes: "", memory: "", suggestion, sessions: [], timer: { elapsed: 0, startedAt: null },
      tasks: [suggestion, "Spend two minutes with the materials.", "Revisit something you made.", "Play for ten minutes, if you feel like it."].map(title => ({ id: crypto.randomUUID(), goalId, title, completed: false })),
    });
  }
  return <form className="panel" onSubmit={submit}>
    <h2>Name what you left behind</h2>
    <label>Hobby name<input name="name" required pattern=".*\S.*" /></label>
    <label>About when did you stop?<input name="stopped" required pattern=".*\S.*" placeholder="Around last winter" /></label>
    <label>Why did you stop?<select name="reason" required defaultValue="">
      <option value="" disabled>Choose a reason</option>
      {reasons.map(reason => <option key={reason}>{reason}</option>)}
    </select></label>
    <label>What do you miss about it?<textarea name="missed" /></label>
    <label>Where did you leave off? (optional)<input name="activity" placeholder="A half-finished charcoal portrait" /></label>
    <button>Create folder</button>
  </form>;
}
