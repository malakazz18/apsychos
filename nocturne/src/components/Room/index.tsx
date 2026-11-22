import type { CSSProperties, ReactNode } from "react";
import type { HobbyFolder } from "../../data/types";
import "./room.css";

interface RoomProps {
  folders: HobbyFolder[];
  sunlight: number;
  creating: boolean;
  onSelect: (id: string) => void;
  onRetired: () => void;
  onToggleCreate: () => void;
  children: ReactNode;
}

export default function Room({ folders, sunlight, creating, onSelect, onRetired, onToggleCreate, children }: RoomProps) {
  return <section className="attic" style={{ "--sun": sunlight } as CSSProperties}>
    <header className="attic-heading"><h1>APSYCHOS</h1><p>The attic of abandoned hobbies</p></header>
    <div className="attic-wall">
      <div className="window" aria-hidden="true" />
      <div className="sunbeam" aria-hidden="true" />
      <section className="memory-wall" aria-label="Active hobby memories">
        {folders.map(folder => <div className="memory-group" key={folder.id}>
          <button className="memory" onClick={() => onSelect(folder.id)}>
          <span className="miniature" aria-hidden="true" />
          <span>{folder.name}</span>
          </button>
          {folder.tasks.some(task => !task.completed) && <ul className="memory-notes" aria-label={folder.name + " unfinished tasks"}>
            {folder.tasks.filter(task => !task.completed).map(task => <li key={task.id}>{task.title}</li>)}
          </ul>}
        </div>)}
      </section>
      <div className="character-corner">
        <div className="hanging-lamp" aria-hidden="true" />
        {/* Mount the R3F Canvas for the seated character and chair here. */}
        <div className="character-stage" />
      </div>
    </div>
    <nav className="attic-actions" aria-label="Attic actions">
      <button aria-expanded={creating} onClick={onToggleCreate}>{creating ? "Cancel" : "+ Bring a hobby back"}</button>
      <button onClick={onRetired}>Retired with honors</button>
    </nav>
    {children}
  </section>;
}
