import { openJournal } from "../../data/journal";
import { useEffect, useState } from "react";

interface Entry { id: string; hobby: string; date: string; file: File }
export default function Journal({ hobby }: { hobby: string }) {
  const [revision, refresh] = useState(0);
  const [entries, setEntries] = useState<(Entry & { url: string })[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    openJournal().then(db => {
      const req = db.transaction("entries").objectStore("entries").index("hobby").getAll(hobby);
      req.onsuccess = () => {
        if (active) setEntries((req.result as Entry[]).sort((a,b) => b.date.localeCompare(a.date)).map(e => {
          const url = URL.createObjectURL(e.file); urls.push(url); return { ...e, url };
        }));
      };
      req.onerror = () => { if (active) setError("Could not read your journal."); };
      db.close();
    }).catch(() => { if (active) setError("Journal storage is unavailable."); });
    return () => { active = false; urls.forEach(url => URL.revokeObjectURL(url)); };
  }, [hobby, revision]);
  async function add(files: File[]) {
    try {
      const db = await openJournal();
      const tx = db.transaction("entries", "readwrite");
      for (const file of files) tx.objectStore("entries").add({ id: crypto.randomUUID(), hobby, date: new Date().toISOString(), file });
      tx.oncomplete = () => { setError(""); refresh(n => n + 1); };
      tx.onabort = () => setError("Could not save the media. Your browser storage may be full.");
      db.close();
    } catch { setError("Could not save the media."); }
  }
  return <section><h3>Field journal</h3><label>Add photos or videos<input type="file" multiple accept="image/*,video/*" onChange={e => {
    const files = Array.from(e.target.files ?? []); e.target.value = ""; void add(files);
  }} /></label>{error && <p role="alert">{error}</p>}
    {["image", "video"].map(type => <section key={type}><h4>{type === "image" ? "Photographs" : "Videos"}</h4>
      {entries.filter(e => e.file.type.startsWith(type + "/")).map(e => <figure key={e.id}>
        {type === "image" ? <img src={e.url} alt={e.file.name} loading="lazy" /> : <video src={e.url} controls preload="metadata" />}
        <figcaption>{new Date(e.date).toLocaleDateString()} · {e.file.name}</figcaption></figure>)}</section>)}</section>;
}

