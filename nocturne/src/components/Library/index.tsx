import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from "react";
import type { HobbyFolder, Reaction } from "../../data/types";
import { progress, readArchive, storageKey } from "../../data/archive";
import FolderDetails from "../FolderDetails";
import { eraseJournal } from "../../data/journal";
import Lettering from "./Lettering";
import FolderList from "./FolderList";
import CreateFolder from "./CreateFolder";
import "../Room/room.css";
const Figure = lazy(() => import("../Room/Figure"));
const lastKey = "apsychos.last";

export default function Library() {
  const [folders, setFolders] = useState(readArchive);
  const [page, go] = useState<"home" | "retired" | "museum" | "create" | "hobby">("home");
  const [last, remember] = useState(() => { try { return localStorage.getItem(lastKey); } catch { return null; } });
  const [id, select] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [reaction, react] = useState<Reaction>({ kind: "idle", serial: 0 });
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [page]);
  function signal(kind: Reaction["kind"]) { react(r => ({ kind, serial: r.serial + 1 })); }
  const selected = folders.find(f => f.id === id);
  const light = progress(page === "hobby" && selected ? [selected] : folders.filter(f => !f.retired)).normalized;
  function open(folder: HobbyFolder) {
    select(folder.id); go("hobby"); signal("open");
    if (!folder.retired) {
      remember(folder.id);
      try { localStorage.setItem(lastKey, folder.id); } catch { setError("Your browser could not remember this visit."); }
    }
  }
  function save(next: HobbyFolder[]) {
    setFolders(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setError(""); }
    catch { setError("Your changes are only available until this page closes. Browser storage is unavailable."); }
  }
  function update(folder: HobbyFolder) {
    const newlyDone = folder.tasks.find(t => t.completed && selected?.tasks.some(old => old.id === t.id && !old.completed));
    if (newlyDone) {
      signal(folder.tasks.filter(t => t.goalId === newlyDone.goalId).every(t => t.completed) ? "celebrate" : "complete");
      folder = { ...folder, tasks: folder.tasks.map(t => t.id === newlyDone.id ? { ...t, completedAt: new Date().toISOString() } : t) };
    }
    save(folders.map(f => f.id === folder.id ? folder : f));
  }
  function toggleRetired(folder: HobbyFolder) {
    const timer = folder.timer;
    const duration = timer.elapsed + (timer.startedAt === null ? 0 : Math.max(0, Date.now() - timer.startedAt));
    update({ ...folder, retired: !folder.retired, timer: { elapsed: duration, startedAt: null } });
    go(folder.retired ? "museum" : "retired");
  }
  const menu = [
    { label: "Continue where you left off", action: () => { const f = folders.find(f => f.id === last && !f.retired); if (f) open(f); else go("museum"); } },
    { label: "Create a new hobby", action: () => go("create") },
    { label: "Browse library", action: () => go("museum") },
    { label: "Retired hobbies", action: () => go("retired") },
  ];
  const listed = folders.filter(f => f.retired === (page === "retired"));
  return <section className="theatre" data-page={page} style={{ "--day": light * .43, "--fill": light } as CSSProperties}>
    <div className="stage-content">
      <h1 ref={heading} tabIndex={-1}><Lettering text="APSYCHOS" /></h1>
      {error && <p role="alert">{error}</p>}
      {page === "home" && <nav className="title-menu" aria-label="Main menu">{menu.map(m =>
        <button key={m.label} onClick={m.action}><Lettering text={m.label} /></button>)}</nav>}
      {page !== "home" && <button className="back-menu" onClick={() => go("home")}>← Main menu</button>}
      {page === "create" && <CreateFolder onCreate={folder => { save([...folders, folder]); open(folder); }} />}
      {(page === "museum" || page === "retired") && <section className="collection"><h2>{page === "retired" ? "Retired hobbies" : "Hobby library"}</h2>
        {listed.length ? <FolderList folders={listed} onSelect={id => open(listed.find(f => f.id === id)!)} />
          : <p>{page === "retired" ? "Retired hobbies will rest here." : "Your first hobby will appear here."}</p>}
        {page === "museum" && <button onClick={() => go("create")}>Create a new hobby</button>}
      </section>}
      {page === "hobby" && selected && <FolderDetails key={id} folder={selected} onChange={update}
        onSelectGoal={() => signal("tilt")} onBack={() => go(selected.retired ? "retired" : "museum")}
        onRetire={() => toggleRetired(selected)} onDelete={() => {
          if (!window.confirm(`Permanently delete “${selected.name}”, including its journal and session history?`)) return;
          save(folders.filter(f => f.id !== selected.id)); go(selected.retired ? "retired" : "museum");
          void eraseJournal(selected.id).catch(() => setError("Some journal media could not be removed from browser storage."));
        }} />}
    </div>
    <aside className="watcher" aria-label="A seated under the attic lamp">
      <div className="hanging-lamp" aria-hidden="true" /><div className="wall-opening" />
      <Suspense fallback={null}><Figure flicker={page === "home"} light={light} reaction={reaction} /></Suspense>
    </aside>
  </section>;
}
