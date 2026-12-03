export type SoundType = "hover" | "click" | "open-panel" | "back" | "confirm" | "error";

const MUSIC_FILE = `${import.meta.env.BASE_URL}audio/music.mp3`;

const cues: Record<SoundType, [number, number, number, number]> = {
  // Start Hz, end Hz, duration in seconds, peak gain.
  hover: [430, 460, .045, .009],
  click: [300, 225, .065, .027],
  "open-panel": [220, 330, .16, .032],
  back: [330, 220, .14, .025],
  confirm: [370, 554, .19, .032],
  error: [200, 173, .22, .024],
};
const key = "apsychos.audio.muted";
function readMuted() {
  try { return localStorage.getItem(key) !== "false"; }
  catch { return true; }
}
let muted = readMuted();
let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let music: { gain: GainNode; started: number; peak: number; sources: AudioScheduledSourceNode[] } | undefined;
let song: AudioBuffer | null = null;
let lastHover = -1;

function roomLoop(audio: AudioContext, output: GainNode) {
  const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = audio.createBufferSource(), filter = audio.createBiquadFilter(), level = audio.createGain();
  noise.buffer = buffer; noise.loop = true;
  filter.frequency.value = 420; level.gain.value = .024;
  noise.connect(filter).connect(level).connect(output);
  const breath = audio.createOscillator(), depth = audio.createGain();
  breath.frequency.value = .19; depth.gain.value = .014;
  breath.connect(depth).connect(level.gain);
  const wood = audio.createOscillator(), creak = audio.createGain();
  wood.type = "triangle"; wood.frequency.value = 112; creak.gain.value = 0;
  for (let t = 1; t < 4; t += .1) creak.gain.setValueAtTime(.006 * Math.max(0, Math.sin(t * 4)), audio.currentTime + t);
  creak.gain.setTargetAtTime(0, audio.currentTime + 4, .12);
  wood.connect(creak).connect(output);
  return [noise, breath, wood];
}


// Load the music file from public/audio/
export async function loadMusic() {
  if (song) return; // Already loaded
  try {
    const response = await fetch(MUSIC_FILE);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const arrayBuffer = await response.arrayBuffer();
    if (!ctx) await unlockAudio();
    if (ctx) {
      song = await ctx.decodeAudioData(arrayBuffer);
      if (!muted && music) setMusic(song); // Switch to song if already playing
    }
  } catch (err) {
    console.error("Could not load music:", err);
  }
}
// Pass a decoded song to replace the room loop, or null to return to it.
export function setMusic(buffer: AudioBuffer | null) {
  song = buffer;
  if (!ctx || !master || muted) return;
  const now = ctx.currentTime, fade = 1.2;
  if (music) {
    const previous = music;
    const level = previous.peak * Math.min(1, (now - previous.started) / fade);
    previous.gain.gain.cancelScheduledValues(now);
    previous.gain.gain.setValueAtTime(level, now);
    previous.gain.gain.linearRampToValueAtTime(0, now + fade);
    previous.sources[0].onended = () => previous.gain.disconnect();
    previous.sources.forEach(source => source.stop(now + fade));
  }
  const gain = ctx.createGain();
  gain.connect(master);
  let sources: AudioScheduledSourceNode[];
  if (buffer) {
    const source = ctx.createBufferSource();
    source.buffer = buffer; source.loop = true; source.connect(gain);
    sources = [source];
  } else sources = roomLoop(ctx, gain);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(buffer ? .12 : 1, now + fade);
  sources.forEach(source => source.start(now));
  music = { gain, sources, started: now, peak: buffer ? .12 : 1 };
}

export function unlockAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : .55;
    master.connect(ctx.destination);
  }
  if (!muted && !music) setMusic(song);
  return ctx.state === "running" ? Promise.resolve() : ctx.resume();
}
export function isMuted() { return muted; }
export function setMuted(value: boolean) {
  muted = value;
  try { localStorage.setItem(key, String(value)); } catch { /* Session preference still applies. */ }
  if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : .55, ctx.currentTime, .008);
  if (muted && music) {
    const previous = music;
    previous.sources[0].onended = () => previous.gain.disconnect();
    previous.sources.forEach(source => source.stop(ctx!.currentTime + .05));
    music = undefined;
  }
  if (!muted && !music) setMusic(song);
}
export function play(cue: SoundType) {
  if (muted || !ctx || !master || ctx.state !== "running") return;
  const now = ctx.currentTime;
  if (cue === "hover" && now - lastHover < .09) return;
  if (cue === "hover") lastHover = now;
  const [start, end, duration, peak] = cues[cue];
  const tone = ctx.createOscillator(), envelope = ctx.createGain();
  tone.frequency.setValueAtTime(start, now);
  tone.frequency.exponentialRampToValueAtTime(end, now + duration);
  envelope.gain.setValueAtTime(.0001, now);
  envelope.gain.exponentialRampToValueAtTime(peak, now + .012);
  envelope.gain.exponentialRampToValueAtTime(.0001, now + duration);
  tone.connect(envelope).connect(master);
  tone.onended = () => { tone.disconnect(); envelope.disconnect(); };
  tone.start(now); tone.stop(now + duration);
}
