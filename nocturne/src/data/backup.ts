import { migrate } from "./archive.ts";
import { readJournal, type JournalEntry } from "./journal.ts";
import type { HobbyFolder } from "./types";
export { replaceMedia } from "./journal.ts";

export async function downloadArchive(folders: HobbyFolder[], last: string | null) {
  const ids = new Set(folders.map(f=>f.id));
  const media = (await readJournal()).filter(entry=>ids.has(entry.hobby));
  const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,folders,last,media})],{type:"application/json"}));
  const a=document.createElement("a"); a.href=url; a.download="apsychos-archive.json"; a.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export async function importArchive(file: File) {
  const data=JSON.parse(await file.text());
  if (data?.version!==1 || !Array.isArray(data.folders) || !Array.isArray(data.media)) throw Error("Unknown archive format.");
  const folders=migrate(data.folders);
  // Own exports are already migrated. Reject partial/corrupt records before writing.
  if (folders.length!==data.folders.length || folders.some((f,i)=>{
    const raw=data.folders[i];
    if (!Array.isArray(raw.tasks) || !Array.isArray(raw.goals) || !Array.isArray(raw.sessions) ||
      typeof raw.retired !== "boolean" || !raw.timer || !Number.isFinite(raw.timer.elapsed) ||
      raw.timer.elapsed < 0 || (raw.timer.startedAt !== null && !Number.isFinite(raw.timer.startedAt))) return true;
    return ["tasks","goals","sessions","keepsakes"].some(k=>
      (raw[k]?.length ?? 0)!==(f[k as "tasks"|"goals"|"sessions"|"keepsakes"]?.length ?? 0));
  })) throw Error("Incomplete archive.");
  const rows:JournalEntry[]=[];
  for(const m of data.media){
    if(typeof m?.id!=="string" || typeof m.name!=="string" || typeof m.date!=="string" ||
      !folders.some(f=>f.id===m.hobby) || typeof m.data!=="string" || !/^data:(image|video)\/[\w.+-]+;base64,/.test(m.data)) throw Error("Unreadable journal entry.");
    rows.push({id:m.id,hobby:m.hobby,date:m.date,name:m.name,data:m.data});
  }
  return {folders,rows,last:folders.some(f=>f.id===data.last&&!f.retired)?String(data.last):null};
}

