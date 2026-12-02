// Legacy journals stored File objects in IndexedDB. Move them only after the
// portable copy has been saved. Large legacy videos can still be read in place.
export interface JournalEntry { id:string; hobby:string; name:string; date:string; data:string }
const key="apsychos.journal.v2";
function openJournal(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("apsychos.journal",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("entries",{keyPath:"id"}).createIndex("hobby","hobby");
    request.onsuccess=()=>resolve(request.result); request.onerror=()=>reject(request.error);
  });
}
export function encode(file:File):Promise<string> {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader(); reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(reader.error); reader.readAsDataURL(file);
  });
}
function stored(): JournalEntry[] { return JSON.parse(localStorage.getItem(key) ?? "[]"); }
async function legacy():Promise<JournalEntry[]> {
  const db=await openJournal();
  const rows=await new Promise<{id:string;hobby:string;date:string;file:File}[]>((resolve,reject)=>{
    const req=db.transaction("entries").objectStore("entries").getAll();
    req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error); db.close();
  });
  return Promise.all(rows.map(async r=>({id:r.id,hobby:r.hobby,date:r.date,name:r.file.name,data:await encode(r.file)})));
}
async function removeOld(ids:string[]) {
  if(!ids.length) return;
  const db=await openJournal();
  await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction("entries","readwrite"), store=tx.objectStore("entries");
    ids.forEach(id=>store.delete(id)); tx.oncomplete=()=>resolve(); tx.onabort=()=>reject(tx.error); db.close();
  });
}
export async function readJournal() {
  const old=await legacy(), current=stored();
  if(!old.length) return current;
  const merged=[...current,...old.filter(entry=>!current.some(c=>c.id===entry.id))];
  try {localStorage.setItem(key,JSON.stringify(merged)); await removeOld(old.map(r=>r.id));}
  catch { /* An oversized legacy journal remains available for viewing and export. */ }
  return merged;
}
export async function addJournal(hobby:string,files:File[]) {
  const entries=await Promise.all(files.map(async file=>({id:crypto.randomUUID(),hobby,date:new Date().toISOString(),name:file.name,data:await encode(file)})));
  localStorage.setItem(key,JSON.stringify([...stored(),...entries]));
}
export async function replaceMedia(rows:JournalEntry[]) {
  const old=await legacy(), previous=localStorage.getItem(key);
  localStorage.setItem(key,JSON.stringify(rows));
  try {await removeOld(old.map(r=>r.id));}
  catch(error){if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous);throw error;}
}
export async function eraseJournal(hobby:string) {
  const old=await legacy();
  await removeOld(old.filter(r=>r.hobby===hobby).map(r=>r.id));
  localStorage.setItem(key,JSON.stringify(stored().filter(r=>r.hobby!==hobby)));
}
