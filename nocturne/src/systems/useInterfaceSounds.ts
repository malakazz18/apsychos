import { useEffect, useRef } from "react";
import { play, unlockAudio } from "./sound";
import type { SoundType } from "./sound";

const selector = 'button, summary, [role="button"], [role="menuitem"], a[href]';
function control(target: EventTarget | null) {
  const el = target instanceof Element ? target.closest<HTMLElement>(selector) : null;
  return el?.matches(':disabled, [aria-disabled="true"]') ? null : el;
}
function cue(el: HTMLElement): SoundType {
  if (el.dataset.sound === "back" || el.dataset.sound === "confirm" || el.dataset.sound === "open-panel") return el.dataset.sound;
  if (el.tagName === "SUMMARY") return el.parentElement?.hasAttribute("open") ? "back" : "open-panel";
  if (el.closest("nav") || el.matches(".folder, a[href]")) return "open-panel";
  return "click";
}

export function useInterfaceSounds() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const area = root.current;
    if (!area) return;
    const unlock = () => {
      try { void unlockAudio().then(removeUnlockListeners).catch(() => {}); }
      catch { /* Controls also work on devices without Web Audio. */ }
    };
    function removeUnlockListeners() {
      for (const type of ["pointerdown", "keydown", "click"]) window.removeEventListener(type, unlock, true);
    }
    for (const type of ["pointerdown", "keydown", "click"]) window.addEventListener(type, unlock, true);
    function hover(e: PointerEvent) {
      const el = control(e.target);
      if (el && e.pointerType !== "touch" && !(e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) play("hover");
    }
    function focus(e: FocusEvent) { if (control(e.target)?.matches(":focus-visible")) play("hover"); }
    function click(e: MouseEvent) {
      const el = control(e.target);
      if (!el || (el instanceof HTMLButtonElement && el.form && el.type === "submit")) return;
      play(cue(el));
    }
    const confirm = () => play("confirm");
    let lastError = -Infinity;
    function error() {
      if (performance.now() - lastError > 250) play("error");
      lastError = performance.now();
    }
    const observer = new MutationObserver(records => {
      if (records.some(r => (r.target instanceof Element && r.target.closest('[role="alert"]')) ||
        [...r.addedNodes].some(n => n instanceof Element && (n.matches('[role="alert"]') || n.querySelector('[role="alert"]'))))) error();
    });
    observer.observe(area, { subtree:true, childList:true, characterData:true });
    area.addEventListener("pointerover", hover); area.addEventListener("focusin", focus);
    area.addEventListener("click", click, true); area.addEventListener("submit", confirm, true);
    area.addEventListener("invalid", error, true);
    return () => {
      observer.disconnect(); removeUnlockListeners();
      area.removeEventListener("pointerover", hover); area.removeEventListener("focusin", focus);
      area.removeEventListener("click", click, true); area.removeEventListener("submit", confirm, true);
      area.removeEventListener("invalid", error, true);
    };
  }, []);
  return root;
}
