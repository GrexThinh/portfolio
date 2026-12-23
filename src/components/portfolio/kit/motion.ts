"use client";

// Motion hooks shared by every section, ported from the source's code-component kit.

import { useEffect, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";

/** One shared requestAnimationFrame loop (the source's __ovTick). Returns an unsubscribe. */
type Tick = (t: number) => void;
const subs = new Set<Tick>();
let raf = 0;
function loop(t: number) {
  subs.forEach((fn) => fn(t));
  raf = subs.size ? requestAnimationFrame(loop) : 0;
}
export function onTick(fn: Tick): () => void {
  subs.add(fn);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(fn);
  };
}

const RM = "(prefers-reduced-motion: reduce)";
function subscribeRm(cb: () => void) {
  const mq = window.matchMedia(RM);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeRm,
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

function holdFree() {
  return !/(^|\s)sh-hold/.test(document.documentElement.className);
}
function subscribeHold(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
/** True while the page loader / page transition is not holding the page (no `sh-hold*` class on <html>). */
export function useHoldReleased(): boolean {
  return useSyncExternalStore(subscribeHold, holdFree, () => false);
}

/**
 * The source's `on` flag: flips to true once (never back) when the element enters the viewport,
 * after the loader has released the page. Threshold = min(threshold, 80px of the element).
 * Keyboard focus inside the element also turns it on, and marks it `data-kb` so it appears without transitions.
 */
export function useInView(ref: RefObject<HTMLElement | null>, threshold = 0.16): boolean {
  const [on, setOn] = useState(false);
  const rm = useReducedMotion();
  const free = useHoldReleased();
  useEffect(() => {
    if (rm || !free) return;
    const el = ref.current;
    if (!el) return;
    const focusIn = (e: FocusEvent) => {
      try {
        if ((e.target as Element).matches(":focus-visible")) {
          el.setAttribute("data-kb", "");
          void el.offsetWidth;
        }
      } catch {}
      setOn(true);
    };
    const focusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null)) el.removeAttribute("data-kb");
    };
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((x) => x.isIntersecting)) {
          io.disconnect();
          setOn(true);
        }
      },
      { threshold: Math.max(0.005, Math.min(threshold, 80 / Math.max(1, el.offsetHeight))) },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
    };
  }, [ref, threshold, rm, free]);
  return on || rm;
}

/** Inline reveal used all over the source: fade + rise, with a delay in ms. */
export function rise(on: boolean, delay = 0, dist = 18): CSSProperties {
  return {
    opacity: on ? 1 : 0,
    translate: on ? "0 0" : `0 ${dist}px`,
    transition: `opacity .7s ease ${delay}ms, translate .8s cubic-bezier(.16,.84,.24,1) ${delay}ms`,
  };
}

const GLYPHS = "<>/{}[]()=+*#;:01";

/**
 * "Compile": while running, the not-yet-revealed part of the text is random code glyphs,
 * re-rolled every 45ms; the real text is revealed left to right over `ms` (max 900).
 * Returns null when settled (show the real text).
 */
export function useCompile(text: string, on: boolean, rm: boolean, ms = 700): string | null {
  const [g, setG] = useState<string | null>(null);
  useEffect(() => {
    if (!on || rm) return;
    let id = 0;
    let start = 0;
    let lastStep = -1;
    const dur = Math.min(900, ms);
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, Math.max(0, (t - start) / dur));
      const n = Math.floor((t - start) / 45);
      if (n !== lastStep || p >= 1) {
        lastStep = n;
        const cut = Math.floor(p * text.length);
        setG(p >= 1 ? null : text.slice(0, cut) + text.slice(cut).replace(/\S/g, () => GLYPHS[(Math.random() * 17) | 0]));
      }
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [text, on, rm, ms]);
  return !on || rm ? null : g;
}

/** Count-up for a value like "46", "1,240", "0.8 s", "$12k": eases out (cubic) over `ms`. Keeps prefix/suffix, decimals, commas. */
export function useCount(value: string, on: boolean, rm: boolean, ms = 1400): string {
  const m = String(value || "").match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
  const [k, setK] = useState(0);
  const run = !!m && on && !rm;
  useEffect(() => {
    if (!run) return;
    let id = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, Math.max(0, (t - start) / ms));
      setK(1 - (1 - p) ** 3);
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [run, value, ms]);
  if (!m) return String(value || "");
  const n = parseFloat(m[2].replace(/,/g, ""));
  const dec = (m[2].split(".")[1] || "").length;
  const v = n * (run ? k : 1);
  const s = dec ? v.toFixed(dec) : String(Math.round(v));
  const out = /,/.test(m[2]) ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : s;
  return m[1] + out + m[3];
}

/** Hash-link helper the source used on every button: smooth-scroll to an in-page anchor through Lenis. */
export function scrollToHash(e: { preventDefault: () => void }, href: string) {
  const m = String(href || "").match(/^\/?#([\w-]+)$/);
  if (!m) return;
  const target = document.getElementById(m[1]);
  if (!target) return;
  e.preventDefault();
  const lenis = (window as unknown as { lenis?: { scrollTo: (t: Element, o?: { offset?: number }) => void } }).lenis;
  if (lenis) lenis.scrollTo(target, { offset: -20 });
  else target.scrollIntoView({ behavior: "smooth", block: "start" });
  try {
    history.replaceState(null, "", "#" + m[1]);
  } catch {}
}
