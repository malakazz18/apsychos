import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { HobbyFolder } from "../../data/types";
import { warmth } from "../../data/room";
import { downloadArchive, importArchive, replaceMedia } from "../../data/backup";
import Ambience from "../Room/Ambience";
import { readArchive, storageKey } from "../../data/archive";
import FolderDetails from "../FolderDetails";
import { eraseJournal } from "../../data/journal";
import FolderList from "./FolderList";
import CreateFolder from "./CreateFolder";
import CreatureChat from "../../chat/CreatureChat";
import "../Room/room.css";
const lastKey = "apsychos.last";

export default function Library() {
  const [folders, setFolders] = useState(readArchive);
  const [page, go] = useState<"home" | "retired" | "museum" | "create" | "hobby">("home");
  const [entered, setEntered] = useState(false);
  const [last, remember] = useState(() => { try { return localStorage.getItem(lastKey); } catch { return null; } });
  const [id, select] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showFallback, setShowFallback] = useState(false);
  const [videoMotion, setVideoMotion] = useState(() => {
    try { return localStorage.getItem("apsychos.video.motion") !== "false"; }
    catch { return true; }
  });
  const videoRef = useRef<HTMLVideoElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [page]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoLoaded || entered) return;
    if (videoMotion) video.play().catch(() => {});
    else { video.pause(); video.currentTime = 0; }
  }, [videoMotion, videoLoaded, entered]);
  useEffect(() => {
    if (entered || !videoLoaded || !videoMotion) return;
    const retry = () => { if (videoRef.current?.paused) videoRef.current.play().catch(() => {}); };
    document.addEventListener("click", retry, { once: true });
    return () => document.removeEventListener("click", retry);
  }, [entered, videoLoaded, videoMotion]);
  useEffect(() => {
    if (entered) return;
    const timer = setTimeout(() => {
      if (!videoLoaded && !videoError) setShowFallback(true);
    }, 4000);
    return () => clearTimeout(timer);
  }, [entered, videoLoaded, videoError]);
  const selected = folders.find(f => f.id === id);
  const light = warmth(page === "hobby" && selected ? [selected] : folders.filter(f => !f.retired));
  function open(folder: HobbyFolder) {
    select(folder.id); go("hobby");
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
      folder = { ...folder, tasks: folder.tasks.map(t => t.id === newlyDone.id ? { ...t, completedAt: new Date().toISOString() } : t) };
    }
    save(folders.map(f => f.id === folder.id ? folder : f));
  }
  function toggleRetired(folder: HobbyFolder, farewell?: string) {
    const timer = folder.timer;
    const duration = timer.elapsed + (timer.startedAt === null ? 0 : Math.max(0, Date.now() - timer.startedAt));
    update({ ...folder, farewell: farewell ?? folder.farewell, retired: !folder.retired, timer: { elapsed: duration, startedAt: null } });
    go(folder.retired ? "museum" : "retired");
  }
  async function restore(file: File) {
    setBusy(true);
    try {
      const backup = await importArchive(file);
      if (!window.confirm("Replace the hobbies, photos and sessions on this device with this backup?")) return;
      const old = localStorage.getItem(storageKey);
      const previousLast = localStorage.getItem(lastKey);
      try {
        localStorage.setItem(storageKey, JSON.stringify(backup.folders));
        if (backup.last) localStorage.setItem(lastKey,backup.last); else localStorage.removeItem(lastKey);
        await replaceMedia(backup.rows);
      } catch (cause) {
        if (old !== null) localStorage.setItem(storageKey,old); else localStorage.removeItem(storageKey);
        if (previousLast !== null) localStorage.setItem(lastKey,previousLast); else localStorage.removeItem(lastKey);
        throw cause;
      }
      setFolders(backup.folders); remember(backup.last); setError("Archive restored.");
    } catch { setError("Could not restore this backup. Check the file and available browser storage."); }
    finally { setBusy(false); }
  }
  function toggleVideoMotion() {
    const next = !videoMotion;
    setVideoMotion(next);
    try { localStorage.setItem("apsychos.video.motion", String(next)); } catch { /* Keep the preference for this visit. */ }
  }
  const menu = [
    { label: "Continue where you left off", action: () => { const f = folders.find(f => f.id === last && !f.retired); if (f) open(f); else go("museum"); } },
    { label: "Create a new hobby", action: () => go("create") },
    { label: "Browse library", action: () => go("museum") },
    { label: "Retired hobbies", action: () => go("retired") },
  ];
  const listed = folders.filter(f => f.retired === (page === "retired"));
  return <section className="theatre" data-page={page} style={{ "--day": light * .43, "--fill": light } as CSSProperties}>
    <div className="stage-content" inert={busy}>
      <h1 ref={heading} tabIndex={-1}>APSYCHOS</h1>
      {error && <p role={error === "Archive restored." ? "status" : "alert"}>{error}</p>}
      {page === "home" && <nav className="title-menu" aria-label="Main menu">{menu.map(m =>
        <button key={m.label} onClick={() => { setEntered(true); m.action(); }}>{m.label}</button>)}</nav>}
      {page !== "home" && <button data-sound="back" className="back-menu" onClick={() => go("home")}>← Main menu</button>}
      {page === "create" && <CreateFolder onCreate={folder => { save([...folders, folder]); open(folder); }} />}
      {(page === "museum" || page === "retired") && <section className="collection"><h2>{page === "retired" ? "Retired hobbies" : "Hobby library"}</h2>
        {listed.length ? <FolderList folders={listed} onSelect={id => open(listed.find(f => f.id === id)!)} />
          : <p>{page === "retired" ? "Retired hobbies will rest here." : "Your first hobby will appear here."}</p>}
        {page === "museum" && <button data-sound="open-panel" onClick={() => go("create")}>Create a new hobby</button>}
        {page === "museum" && <details><summary>Archive backup</summary><button onClick={()=>void downloadArchive(folders,last).catch(()=>setError("Could not export the archive."))}>Export archive</button>
          <label>Import archive<input type="file" accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void restore(f);}} /></label></details>}
      </section>}
      {page === "hobby" && selected && <FolderDetails key={id} folder={selected} onChange={update}
        onBack={() => go(selected.retired ? "retired" : "museum")}
        onRetire={note => toggleRetired(selected,note)} onDelete={() => {
          if (!window.confirm(`Permanently delete "${selected.name}", including its journal and session history?`)) return;
          save(folders.filter(f => f.id !== selected.id)); go(selected.retired ? "retired" : "museum");
          void eraseJournal(selected.id).catch(() => setError("Some journal media could not be removed from browser storage."));
        }} />}
      <Ambience />
    </div>
    <aside className="room-light" aria-label="Character scene">
      <div className="hanging-lamp" aria-hidden="true" /><div className="wall-opening" />
      <div className="dust" aria-hidden="true" />
      <div className="character-video">
        {entered ? (
          <img className="el-standing" src={`${import.meta.env.BASE_URL}el-standing.png`} alt="El stands facing you." data-motion={videoMotion} />
        ) : <>
          {(showFallback || videoError) && <span className="video-fallback" role="status">{videoError ? "A's scene could not load. Reload to try again." : "Opening the attic…"}</span>}
          <video ref={videoRef} src={`${import.meta.env.BASE_URL}character-seated.webm`} autoPlay={videoMotion} loop muted playsInline preload="auto"
            style={{ opacity: videoLoaded ? 1 : 0, transition: "opacity 0.6s ease-in-out" }}
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => { setVideoError(true); }} />
        </>}
          <CreatureChat folder={page === "hobby" ? selected : undefined} onChange={update} />
          <button className="video-motion-toggle" aria-label="Character motion" aria-pressed={videoMotion} onClick={toggleVideoMotion}>
            Motion · {videoMotion ? "on" : "off"}
          </button>
        </div>
    </aside>
  </section>;
}
