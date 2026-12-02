import type { HobbyFolder } from "../../../data/types";

export default function FolderCard({ folder, onSelect }: { folder: HobbyFolder; onSelect: (id: string) => void }) {
  return <button className="folder" onClick={() => onSelect(folder.id)}>
    <strong>{folder.name}</strong><span>{folder.tasks.length ? `${folder.tasks.filter(task => task.completed).length} / ${folder.tasks.length} steps complete` : "Choose a first step"}</span>{folder.retired && <small>{folder.farewell || "Resting with honors."}</small>}
  </button>;
}
