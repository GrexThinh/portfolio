"use client";

// ShLoader. The source reloads the document after the leave animation; here the click is
// intercepted, the page leaves, router.push runs under the cover, and the new route arrives.

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { site } from "../data/content";
import { useCompile } from "../kit/motion";
import { M } from "../kit/ui";
import { getLenis } from "./env";

type Mode = "boot" | "load" | "lift" | "idle" | "leave" | "arrive";
type ShWindow = Window & { __shlRun?: number; __shlDone?: number; __shGo?: (href: string) => boolean };

const LINE = [site.name, site.descriptor].filter(Boolean).join(" — ").toLowerCase();
const DURATION = 900;
const CLASSES = ["shl-go", "shl-arrive", "shl-leave", "sh-hold-ld", "sh-hold-pt"];

const trim = (p: string) => p.replace(/\/+$/, "") || "/";
/** A same-origin URL on another page, or null. */
function otherPage(href: string): URL | null {
  try {
    const u = new URL(href, location.href);
    return u.origin === location.origin && trim(u.pathname) !== trim(location.pathname) ? u : null;
  } catch {
    return null;
  }
}
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Loader() {
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setModeState] = useState<Mode>("boot");
  const [ms, setMs] = useState(DURATION);
  const [ready, setReady] = useState(false);
  const modeRef = useRef<Mode>("boot");
  const busy = useRef(false);
  const pending = useRef(false);
  const timers = useRef<number[]>([]);

  const setMode = useCallback((m: Mode) => {
    modeRef.current = m;
    setModeState(m);
  }, []);
  const later = useCallback((fn: () => void, t: number) => {
    timers.current.push(window.setTimeout(fn, t));
  }, []);
  const clear = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
  }, []);
  const reset = useCallback(() => {
    document.documentElement.classList.remove(...CLASSES);
    pending.current = false;
    busy.current = false;
    setMode("idle");
  }, [setMode]);
  /** Open the cover: release the page's reveals, play the lift, then tidy up. */
  const lift = useCallback(() => {
    if (modeRef.current === "lift" || modeRef.current === "idle") return;
    document.documentElement.classList.remove("sh-hold-ld", "sh-hold-pt");
    (window as ShWindow).__shlDone = 1;
    setMode("lift");
    later(reset, 560);
  }, [later, reset, setMode]);

  // First load: either arrive (hard navigation mid-transition), run the loader, or do nothing.
  useEffect(() => {
    const root = document.documentElement;
    (window as ShWindow).__shlRun = 1;
    let from = "";
    try {
      from = sessionStorage.getItem("sh-pt") || "";
      sessionStorage.removeItem("sh-pt");
    } catch {}
    if (from && !reduced()) {
      later(() => {
        root.classList.add("shl-arrive", "sh-hold-pt");
        root.classList.remove("shl-go", "sh-hold-ld");
        setMode("arrive");
        later(lift, 70);
      }, 0);
    } else if (!root.classList.contains("shl-go") || reduced()) {
      later(reset, 0);
    } else {
      try {
        sessionStorage.setItem("sh-loaded", "1");
      } catch {}
      const d = Math.round(Math.max(500, Math.min(DURATION, DURATION + 400 - performance.now())));
      root.style.setProperty("--shl-d", d + "ms");
      later(() => {
        setMs(d);
        setMode("load");
        if (performance.now() > 3500) later(lift, 0);
        else {
          later(() => setReady(true), d);
          later(lift, d + 100);
          later(lift, 4000);
        }
      }, 0);
    }
    return clear;
  }, [clear, later, lift, reset, setMode]);

  // The new route has rendered under the cover.
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    clear();
    const root = document.documentElement;
    try {
      sessionStorage.removeItem("sh-pt");
    } catch {}
    root.classList.add("shl-arrive", "sh-hold-pt");
    root.classList.remove("shl-leave");
    later(() => {
      setMode("arrive");
      later(lift, 70);
    }, 0);
  }, [pathname, clear, later, lift, setMode]);

  useEffect(() => {
    const push = (u: URL) => router.push(u.pathname + u.search + u.hash);
    const leave = (u: URL) => {
      busy.current = true;
      clear();
      document.documentElement.classList.add("shl-leave");
      setMode("leave");
      try {
        sessionStorage.setItem("sh-pt", JSON.stringify({ p: u.pathname }));
      } catch {}
      later(() => {
        // Hold the incoming page's reveals and put it at the top while it is covered.
        document.documentElement.classList.add("sh-hold-pt");
        pending.current = true;
        if (!u.hash) getLenis()?.scrollTo(0, { immediate: true, force: true });
        push(u);
      }, 520);
      later(() => {
        try {
          sessionStorage.removeItem("sh-pt");
        } catch {}
        reset();
      }, 4520);
    };
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.closest("[data-no-trans]")) return;
      const href = a.getAttribute("href") || "";
      if (/^(mailto|tel|sms|javascript):/i.test(href) || href.startsWith("#")) return;
      const u = otherPage(a.href);
      if (!u) return;
      e.preventDefault();
      if (reduced()) push(u);
      else if (!busy.current && modeRef.current === "idle") leave(u);
    };
    // Programmatic navigation (the closing section's form goes to /contact through this).
    (window as ShWindow).__shGo = (href) => {
      const u = otherPage(href);
      if (!u) window.location.assign(href);
      else if (reduced() || busy.current || modeRef.current !== "idle") push(u);
      else leave(u);
      return true;
    };
    const pageShow = (e: PageTransitionEvent) => {
      if (e.persisted) reset();
    };
    window.addEventListener("click", click);
    window.addEventListener("pageshow", pageShow);
    return () => {
      window.removeEventListener("click", click);
      window.removeEventListener("pageshow", pageShow);
      delete (window as ShWindow).__shGo;
    };
  }, [router, clear, later, reset, setMode]);

  // Any key but Tab skips the loader.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (modeRef.current === "load" && e.key !== "Tab") lift();
    };
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  }, [lift]);

  const glyphs = useCompile(LINE, mode === "load", false, Math.min(820, ms * 0.72));
  const skip = () => {
    if (modeRef.current === "load") lift();
  };

  if (mode === "idle") return null;
  return (
    <div className={`shl is-${mode}`} data-shl={mode} style={M} aria-hidden={mode !== "load"} onClick={skip}>
      <div className="shl-wipe" />
      <div className="shl-scan">
        <i />
      </div>
      <div className="shl-mid" role="status" aria-live="polite">
        <p className="shl-line">
          <span className="shl-p" aria-hidden="true">
            &gt;
          </span>
          <span className="shl-t">
            <span className={glyphs === null ? "shl-f" : "shl-f is-h"}>{LINE}</span>
            {glyphs === null ? null : (
              <span className="shl-g" aria-hidden="true">
                {glyphs}
              </span>
            )}
          </span>
          <i className="shl-caret" aria-hidden="true" />
        </p>
        <div className="shl-bar" aria-hidden="true">
          <i />
        </div>
        <p className="shl-sub" aria-hidden="true">
          <span>{ready ? "ready" : " "}</span>
        </p>
      </div>
      <button
        type="button"
        className="shl-skip"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
      >
        Skip
      </button>
    </div>
  );
}
