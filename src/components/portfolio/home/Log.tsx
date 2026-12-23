"use client";

import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { experience, site } from "../data/content";
import { onTick, rise, useInView, useReducedMotion } from "../kit/motion";
import { Btn, Chip, D, Eb, Hd } from "../kit/ui";
import "./Log.css";

const jobs = experience.slice(0, 6);

/** The source's short "commit hash": FNV-1a of the slug, last 7 hex digits. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ("0000000" + (h >>> 0).toString(16)).slice(-7);
}

const noop = () => () => {};

export function Log() {
  const root = useRef<HTMLElement>(null);
  const graph = useRef<HTMLOListElement>(null);
  const on = useInView(root);
  const rm = useReducedMotion();
  const live = useSyncExternalStore(noop, () => true, () => false);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const final = !live || rm;

  // The branch line draws down to 64% of the viewport and lights the commits it passes. It never retracts.
  useEffect(() => {
    const el = graph.current;
    if (final || !el) return;
    let near = false;
    let shown = 0;
    let target = 0;
    let written = -1;
    let last = -1;
    let nodes: HTMLElement[] = [];
    let offsets: number[] = [];
    const io = new IntersectionObserver(
      (e) => {
        near = e[0].isIntersecting;
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    io.observe(el);
    const measure = () => {
      nodes = Array.from(el.querySelectorAll<HTMLElement>("[data-shlg-node]"));
      const top = el.getBoundingClientRect().top;
      offsets = nodes.map((n) => n.getBoundingClientRect().top - top + 7);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const off = onTick(() => {
      if (!near && shown === target) return;
      const box = el.getBoundingClientRect();
      const height = box.height || 1;
      const vh = window.innerHeight || 1;
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 2 && box.top < vh;
      const p = atEnd ? 1 : Math.min(1, Math.max(0, (vh * 0.64 - box.top) / height));
      if (p > target) target = p;
      shown += (target - shown) * 0.14;
      if (target - shown < 8e-4) shown = target;
      if (Math.abs(shown - written) < 4e-4) return;
      written = shown;
      el.style.setProperty("--lg", shown.toFixed(4));
      const reach = shown * height;
      let lit = -1;
      for (let i = 0; i < offsets.length; i++) if (offsets[i] <= reach + 1) lit = i;
      if (lit !== last) {
        last = lit;
        nodes.forEach((n, i) => n.classList.toggle("is-lit", i <= lit));
      }
    });
    return () => {
      off();
      io.disconnect();
      ro.disconnect();
    };
  }, [final]);

  return (
    <section ref={root} className={`sh sh-sec shlg${final ? " is-final" : ""}`} aria-labelledby={`shlg-h-${id}`}>
      <div className="sh-wrap sh-pad">
        <div className="shlg-top">
          <div className="sh-headblock" id={`shlg-h-${id}`}>
            <Eb text="git log --career" on={on} />
            <Hd text="Four years, *three* teams." on={on} delay={60} />
          </div>
          <div className="shlg-side">
            <p className="sh-lead" style={rise(on, 200)}>
              From intern to full-stack developer on international products. The short version is below, the full resume is a page away.
            </p>
            <div className="shlg-ctas" style={rise(on, 280)}>
              <Btn href={site.resume} label="View resume" kind="ghost" icon="arrow" cur="open resume" />
            </div>
          </div>
        </div>
        <ol className="shlg-graph" ref={graph} aria-label="Career history">
          <li className="shlg-line" aria-hidden="true">
            <i />
          </li>
          {jobs.map((j, i) => (
            <li className={`shlg-row${j.now ? " is-now" : ""}`} key={j.slug}>
              <div className="shlg-when sh-mono" style={rise(on, 300 + i * 70, 12)}>
                <span className="shlg-dates">
                  {j.from}
                  {j.from && (j.now || (j.to && j.to !== j.from)) ? <i> to </i> : null}
                  {j.now ? "Now" : j.to === j.from ? "" : j.to}
                </span>
                <span className="shlg-hash">{hash(j.slug || j.company + j.from)}</span>
              </div>
              <div className="shlg-rail" aria-hidden="true">
                <b data-shlg-node="" className={j.now ? "is-now" : ""} />
              </div>
              <div className="shlg-what" style={rise(on, 340 + i * 70, 12)}>
                <p className="shlg-refs sh-mono">
                  {j.now ? (
                    <span className="shlg-head">
                      <i className="sh-dot" aria-hidden="true" />
                      HEAD → main
                    </span>
                  ) : null}
                  {i === jobs.length - 1 && jobs.length > 1 ? <span className="shlg-first">initial commit</span> : null}
                  <span className="shlg-at">{[j.company, j.city].filter(Boolean).join(" · ")}</span>
                </p>
                <h3 className="shlg-role" style={D}>
                  {j.role}
                </h3>
                {j.line ? <p className="shlg-text">{j.line}</p> : null}
              </div>
              <ul className="shlg-stack" style={rise(on, 380 + i * 70, 12)}>
                {j.stack.map((t) => (
                  <li key={t}>
                    <Chip t={t} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
