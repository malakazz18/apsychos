import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import { Mesh, MathUtils, SpotLight, type Group, type Object3D } from "three";
import type { Reaction } from "../../data/types";

// Keep the cached model independent of the animated scene instance.
function Actor({ reaction, home }: { reaction: Reaction; home: boolean }) {
  const { scene } = useGLTF(import.meta.env.BASE_URL + "models/porcelain-a.glb");

  const actor = useMemo(() => scene.clone(true), [scene]);
  const model = useRef<Group>(null);
  const rig = useRef<Record<string, Object3D | undefined>>({});
  useEffect(() => {
    const root = model.current;
    if (!root) return;
    const coat = root.getObjectByName("Coat");
    const face = root.getObjectByName("Rose_lips");
    rig.current = { coat, face, head: root.getObjectByName("HeadPivot"), wrist: root.getObjectByName("WritingWrist"),
      leftShoulder: root.getObjectByName("Sleeve"), rightShoulder: root.getObjectByName("Sleeve001") };
  }, [actor]);
  const state = useRef({ serial: -1, age: 0, nextGlance: 4, glance: 2, tilt: 0 });
  useFrame(({ clock }, dt) => {
    const parts = rig.current;
    const s = state.current;
    if (s.serial !== reaction.serial) { s.serial = reaction.serial; s.age = 0; }
    s.age += dt; s.glance += dt;
    const time = clock.elapsedTime;
    if (time > s.nextGlance) {
      s.glance = 0; s.nextGlance = time + 5 + Math.random() * 9;
      s.tilt = (Math.random() - .5) * .13;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const amount = reduced ? 0 : 1;
    const celebrate = reaction.kind === "celebrate";
    const spinning = celebrate || reaction.kind === "complete";
    const t = Math.min(1, s.age / (celebrate ? 2.4 : 1.65));
    const pulse = Math.sin(Math.PI * t);
    const glance = Math.sin(Math.PI * Math.min(1, s.glance / 1.1));
    if (parts.head) {
      const head = parts.head;

      head.rotation.y = -.13 + amount * ((spinning ? 2 * Math.PI * MathUtils.smoothstep(t, 0, 1) : 0)
        + .19 * glance + (reaction.kind === "open" ? .25 * pulse : 0));
      head.rotation.x = .14 + amount * (.022 * Math.sin(time * 1.1) - .1 * glance);
      head.rotation.z = 0 + amount * (s.tilt * glance + (reaction.kind === "tilt" || celebrate ? .19 * pulse : 0));
    }
    const breath = amount * (.5 - .5 * Math.cos(time * 1.36 + .12 * Math.sin(time * .29)));
    const rise = breath * (home ? .014 : .005);
    if (parts.coat) {
      parts.coat.scale.set(1 + rise * .26, 1 + rise, 1 + rise * 1.7);
      parts.coat.position.y = -.65 * rise; // Anchor the coat at the seated hips.
    }
    for (const shoulder of [parts.leftShoulder, parts.rightShoulder]) {
      if (shoulder) shoulder.position.y = rise * .72;
    }
    if (parts.wrist) parts.wrist.rotation.z = amount * .05 * Math.sin(time * 7) * (1 - pulse);
    const face = parts.face;
    if (face instanceof Mesh && face.morphTargetDictionary && face.morphTargetInfluences) {
      face.morphTargetInfluences[face.morphTargetDictionary.Smile] = spinning ? pulse * (celebrate ? 1 : .75) : 0;
    }
  });
  return <primitive ref={model} object={actor} />;
}
function Lamp({ power, flicker }: { power: number; flicker: boolean }) {
  const light = useRef<SpotLight>(null);
  useFrame(({ clock }) => {
    if (!light.current) return;
    const t = clock.elapsedTime;
    const variation = flicker && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? .95 + .035 * Math.sin(t * 2.8) - .115 * Math.max(0, Math.sin(t * 4.3) * Math.cos(t * .93)) ** 4 : 1;
    light.current.intensity = power * variation;
  });
  return <spotLight ref={light} position={[.35, 3.9, 2]} intensity={power} angle={.64} penumbra={.9} color="#e9d4b8" />;
}
export default function Figure({ light, reaction, flicker }: { flicker: boolean; light: number; reaction: Reaction }) {
  return <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.62, 5.8], fov: 33 }}
    onCreated={({ camera }) => camera.lookAt(0, 1.38, 0)} fallback={<span>3D view unavailable</span>}>
    <ambientLight intensity={.30 + light * .42} />
    <Lamp power={35 + 13 * light} flicker={flicker} />
    <directionalLight position={[-3, 3, 2]} intensity={.4 + 1.2 * light} color="#ffe1b2" />
    <Actor reaction={reaction} home={flicker} />
  </Canvas>;
}
