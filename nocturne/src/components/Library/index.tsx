import { useState } from "react";
import type { HobbyFolder } from "../../data/types";
import { progress, readArchive, storageKey } from "../../data/archive";
import FolderDetails from "../FolderDetails";
import FolderList from "./FolderList";
import CreateFolder from "./CreateFolder";
import Room from "../Room";

export default function Library() {
  const [folders, setFolders] = useState(readArchive);
  const [selectedId, select] = useState<string | null>(null);
  const [retired, showRetired] = useState(false);
  const [creating, setCreating] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const selected = folders.find(folder => folder.id === selectedId);
  const visible = folders.filter(folder => folder.retired === retired);
  const overall = progress(folders);
  const inRoom = !selected && !retired;

  function save(next: HobbyFolder[]) {
    setFolders(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }
  function update(folder: HobbyFolder) {
    save(folders.map(item => item.id === folder.id ? folder : item));
  }

  return <section data-room-progress={overall.normalized}>
    {!inRoom && <header><h1>APSYCHOS</h1><p>The archive of abandoned hobbies</p></header>}
    {saveError && <p role="alert">Your browser could not save this change. Keep this tab open.</p>}
    {selected ? <FolderDetails key={selected.id} folder={selected} onChange={update}
      onBack={() => select(null)} onRetire={() => {
        update({ ...selected, retired: true });
        showRetired(true);
        select(null);
      }} /> : <>
      {retired ? <>
        <button onClick={() => showRetired(false)}>← Back to the attic</button>
        <h2>Retired with honors</h2>
        {visible.length ? <FolderList folders={visible} onSelect={select} /> :
          <p>Retired hobbies will rest here.</p>}
      </> : <Room folders={visible} sunlight={overall.normalized} onSelect={select}
        onRetired={() => { setCreating(false); showRetired(true); }}
        creating={creating} onToggleCreate={() => setCreating(!creating)}>
        {creating && <CreateFolder onCreate={folder => {
          save([...folders, folder]);
          setCreating(false);
          select(folder.id);
        }} />}
      </Room>}
    </>}
  </section>;
}
