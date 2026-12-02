const fs = require("fs");
const f = "src/components/Library/index.tsx";
let c = fs.readFileSync(f, "utf8");

const r1 = "  const [busy, setBusy] = useState(false);";
const n1 = `  const [busy, setBusy] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);`;
c = c.replace(r1, n1);

const r2 = `  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [page]);`;
const n2 = `  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [page]);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const h = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  useEffect(() => {
    if (page !== "home" || !videoReady) return;
    const id = setInterval(() => {
      if (videoRef.current) console.log("[character-video] currentTime:", videoRef.current.currentTime.toFixed(2));
    }, 500);
    return () => clearInterval(id);
  }, [page, videoReady]);`;
c = c.replace(r2, n2);

const r3 = `    <aside className="room-light" aria-hidden="true">
      <div className="hanging-lamp" aria-hidden="true" /><div className="wall-opening" />
      <div className="dust" aria-hidden="true" />
    </aside>`;
const n3 = `    <aside className="room-light" aria-hidden={page !== "home"}>
      <div className="hanging-lamp" aria-hidden="true" /><div className="wall-opening" />
      <div className="dust" aria-hidden="true" />
      {page === "home" && (
        <div className="character-video">
          {!videoReady && !videoError && <span className="video-loading" role="status">Opening the attic\u2026</span>}
          {videoError && <span className="video-error" role="status">A\u2019s scene could not load. Reload to try again.</span>}
          <video ref={videoRef} src="/character-seated.webm" autoPlay={!reduceMotion} loop muted playsInline preload="auto"
            style={{ display: videoReady && !videoError ? "block" : "none" }}
            onCanPlayThrough={() => setVideoReady(true)}
            onError={() => setVideoError(true)} />
        </div>
      )}
    </aside>`;
c = c.replace(r3, n3);

fs.writeFileSync(f, c, "utf8");
console.log("EDIT_DONE");
