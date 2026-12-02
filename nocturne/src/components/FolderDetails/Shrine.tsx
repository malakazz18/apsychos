import { useState } from "react";
import type { HobbyFolder } from "../../data/types";
import { appendMemory } from "../../data/folderEntries";

export default function Shrine({folder, onChange}: {folder: HobbyFolder; onChange: (f:HobbyFolder)=>void}) {
  const [image, preview] = useState("");
  const [error, warn] = useState("");
  const [busy, loading] = useState(false);
  return <section><h3>Memory shrine</h3>
    {(folder.keepsakes ?? []).map(k => <figure className="polaroid" key={k.id}>
      {k.image && <img src={k.image} alt={k.caption || "A saved hobby memory"} />}<figcaption>{k.caption}</figcaption></figure>)}
    <form onSubmit={e => {
      e.preventDefault();
      const caption = String(new FormData(e.currentTarget).get("caption") ?? "").trim();
      if (!caption && !image) { warn("Add a few words or a photograph first."); return; }
      onChange(appendMemory(folder, caption, image));
      preview(""); warn(""); e.currentTarget.reset();
    }}>
      <label>A moment to keep<textarea name="caption" /></label>
      <label>Photograph (optional)<input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e=>{
        const file=e.target.files?.[0]; preview(""); warn("");
        if (!file) return;
        if (file.size>900000 || !["image/jpeg","image/png","image/webp"].includes(file.type)) {warn("Choose a PNG, JPEG or WebP under 900 KB."); return;}
        const reader=new FileReader(); loading(true);
        reader.onload=()=>preview(String(reader.result)); reader.onerror=()=>warn("The photograph could not be read.");
        reader.onloadend=()=>loading(false); reader.readAsDataURL(file);
      }} /></label><button disabled={busy}>Keep memory</button>{error && <p role="alert">{error}</p>}
    </form></section>;
}
