"use client";

// Site-wide scroll behaviour of the source's "smooth" component: Lenis (fine pointers only),
// smooth in-page anchors, keyboard focus revealed inside horizontal scrollers, early image decoding.

import { useEffect } from "react";
import Lenis from "lenis";
import { onTick } from "../kit/motion";
import "./SmoothScroll.css";

const LERP = 0.1;
const WHEEL_SPEED = 1;
const ANCHOR_OFFSET = 72;

function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const w = window as unknown as { lenis?: Lenis };
    if (w.lenis) return;
    const lenis = new Lenis({ lerp: LERP, wheelMultiplier: WHEEL_SPEED, smoothWheel: true });
    w.lenis = lenis;
    const stop = onTick((t) => lenis.raf(t));
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const href = (e.target as Element | null)?.closest?.("a[href*='#']")?.getAttribute("href") || "";
      const i = href.indexOf("#");
      const path = href.slice(0, i);
      if (i < 0 || (path && path !== location.pathname)) return;
      const hash = href.slice(i + 1);
      const target = hash ? document.getElementById(hash) : null;
      if (!target) return;
      e.preventDefault();
      // a number, not the element: Lenis would also subtract the target's scroll-margin-top
      lenis.scrollTo(target.getBoundingClientRect().top + window.scrollY - ANCHOR_OFFSET);
      try {
        history.pushState(null, "", "#" + hash);
      } catch {}
    };
    window.addEventListener("click", click);
    document.documentElement.classList.add("lenis");
    return () => {
      stop();
      window.removeEventListener("click", click);
      lenis.destroy();
      if (w.lenis === lenis) delete w.lenis;
      document.documentElement.classList.remove("lenis");
    };
  }, []);
}

function useFocusInScrollers() {
  useEffect(() => {
    const focusIn = (e: FocusEvent) => {
      const t = e.target;
      if (!(t instanceof Element) || !t.matches(":focus-visible")) return;
      for (let p = t.parentElement; p && p !== document.body; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if ((ox !== "auto" && ox !== "scroll") || p.scrollWidth <= p.clientWidth + 2) continue;
        const a = p.getBoundingClientRect();
        const b = t.getBoundingClientRect();
        if (b.left < a.left + 24) p.scrollLeft -= a.left + 24 - b.left;
        else if (b.right > a.right - 24) p.scrollLeft += b.right - (a.right - 24);
        break;
      }
    };
    document.addEventListener("focusin", focusIn);
    return () => document.removeEventListener("focusin", focusIn);
  }, []);
}

/** Lazy images within 2.5 viewports are switched to eager and decoded ahead, 8 at a time. */
function useEagerImages() {
  useEffect(() => {
    let queued = false;
    let dead = false;
    const run = () => {
      queued = false;
      if (dead) return;
      const h = window.innerHeight;
      let n = 0;
      document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
        if (n >= 8 || img.dataset.shPre) return;
        const r = img.getBoundingClientRect();
        if (r.top < h * 2.5 && r.bottom > -h) {
          img.dataset.shPre = "1";
          n++;
          img.loading = "eager";
          img.decode?.().catch(() => {});
        }
      });
    };
    const queue = () => {
      if (queued) return;
      queued = true;
      if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 600 });
      else setTimeout(run, 120);
    };
    const first = setTimeout(queue, 900);
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      dead = true;
      clearTimeout(first);
      window.removeEventListener("scroll", queue);
    };
  }, []);
}

export function SmoothScroll() {
  useLenis();
  useFocusInScrollers();
  useEagerImages();
  return null;
}
