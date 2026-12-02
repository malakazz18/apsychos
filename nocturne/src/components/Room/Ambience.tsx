import { useEffect, useState } from "react";
import { isMuted, setMuted, unlockAudio, loadMusic } from "../../systems/sound";

export default function Ambience() {
  const [muted, update] = useState(isMuted);
  const [error, report] = useState("");
  useEffect(() => { void loadMusic(); }, []);
  async function toggle() {
    const next = !isMuted();
    setMuted(next); update(next); report("");
    if (next) return;
    try { await unlockAudio(); }
    catch { setMuted(true); update(true); report("Audio is unavailable on this device."); }
  }
  return <><button className="sound-toggle" aria-label="Music and interface sounds" aria-pressed={!muted}
    onClick={() => void toggle()}>Music · {muted ? "muted" : "on"}</button>{error && <p role="status">{error}</p>}</>;
}
