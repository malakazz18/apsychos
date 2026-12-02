import { addJournal, readJournal, type JournalEntry } from "../../data/journal";
import { useEffect, useState } from "react";

export default function Journal({ hobby }: { hobby:string }) {
  const [revision, refresh]=useState(0), [entries,setEntries]=useState<JournalEntry[]>([]);
  const [error,report]=useState("");
  useEffect(()=>{
    let active=true;
    readJournal().then(rows=>{if(active)setEntries(rows.filter(r=>r.hobby===hobby).sort((a,b)=>b.date.localeCompare(a.date)));})
      .catch(()=>{if(active)report("Could not open your field journal.");});
    return ()=>{active=false;};
  },[hobby,revision]);
  return <section><h3>Field journal</h3><label>Add photos or videos<input type="file" multiple accept="image/*,video/*" onChange={e=>{
    const files=Array.from(e.target.files ?? []); e.target.value="";
    void addJournal(hobby,files).then(()=>{report("");refresh(r=>r+1);}).catch(()=>report("Could not save the media. Try a smaller file."));
  }}/></label>{error && <p role="alert">{error}</p>}
  {entries.map(e=><figure className="polaroid" key={e.id}>{e.data.startsWith("data:image/")?<img src={e.data} alt={e.name} loading="lazy"/>:<video src={e.data} controls preload="metadata"/>}
  <figcaption>{e.name} · {new Date(e.date).toLocaleDateString()}</figcaption></figure>)}</section>;
}
