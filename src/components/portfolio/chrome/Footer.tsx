"use client";

// ShFooter: id line + link columns, local time, and the name set to exactly the container width.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { site, socials } from "../data/content";
import { rise, useInView, useReducedMotion } from "../kit/motion";
import { D } from "../kit/ui";
import { useIsClient } from "./env";
import "./Footer.css";

type Link = [label: string, href: string];
const COLUMNS: { t: string; links: Link[] }[] = [
  { t: "Site", links: [["Home", "/"], ["Work", "/work"], ["Contact", "/contact"]] },
  { t: "About", links: [["About", "/about"], ["Stack", "/stack"], ["Resume", "/resume"]] },
];
const WRITE = site.email ? { href: `mailto:${site.email}`, text: site.email } : { href: "/contact", text: "Send a message" };

const CHARS = Array.from(site.name);
/** Rough advance width of the name in em, to size the wordmark before JS measures it. */
const EM = CHARS.reduce(
  (sum, c) =>
    sum +
    (c === " " ? 0.22 : /[ijlI.,'!|:;]/.test(c) ? 0.26 : /[ftr]/.test(c) ? 0.36 : /[mwMW@]/.test(c) ? 0.82 : /[0-9]/.test(c) ? 0.56 : c === c.toLowerCase() ? 0.52 : 0.64),
  0,
);
const GLYPHS = "<>/{}[]()=+*#;:01";

function useClock(): { t: string; z: string } {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    let id = 0;
    const tick = () => {
      setNow(new Date());
      id = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    };
    id = window.setTimeout(tick, 0);
    return () => window.clearTimeout(id);
  }, []);
  return useMemo(() => {
    if (!now) return { t: "", z: "" };
    const parts = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: site.timezone, timeZoneName: "short" }).formatToParts(now);
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
    return { t: `${get("hour")}:${get("minute")}`, z: get("timeZoneName") };
  }, [now]);
}

/** The name: hidden until a third of it is in view, then "decompiles" into place left to right. */
function Wordmark({ root }: { root: React.RefObject<HTMLElement | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const fit = useRef<HTMLSpanElement>(null);
  const isClient = useIsClient();
  const rm = useReducedMotion();
  const live = isClient && !rm;
  const [seen, setSeen] = useState(false);
  // done = letters resolved so far, roll = glyph frame
  const [{ done, roll }, setRun] = useState({ done: -1, roll: 0 });

  useLayoutEffect(() => {
    const el = box.current;
    const text = fit.current;
    if (!el || !text) return;
    let dead = false;
    let last = 0;
    const size = () => {
      if (dead) return;
      const w = el.clientWidth;
      const fs = parseFloat(getComputedStyle(text).fontSize) || 0;
      const tw = text.getBoundingClientRect().width;
      if (!w || !fs || !tw) return;
      const next = Math.max(12, Math.floor((w / tw) * fs * 10) / 10);
      if (Math.abs(next - last) < 0.5 && Math.abs(tw - w) < 2) return;
      last = next;
      text.style.fontSize = next + "px";
    };
    text.style.fontSize = "";
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    document.fonts.ready.then(size).catch(() => {});
    const timers = [window.setTimeout(size, 300), window.setTimeout(size, 1200)];
    return () => {
      dead = true;
      ro.disconnect();
      timers.forEach(window.clearTimeout);
    };
  }, []);

  useEffect(() => {
    const el = box.current;
    const sec = root.current;
    if (!live || !el) return;
    const start = () => {
      io.disconnect();
      setSeen(true);
    };
    const io = new IntersectionObserver((entries) => entries.some((x) => x.isIntersecting) && start(), { threshold: 0.3 });
    io.observe(el);
    sec?.addEventListener("focusin", start);
    return () => {
      io.disconnect();
      sec?.removeEventListener("focusin", start);
    };
  }, [live, root]);

  const running = live && seen;
  useEffect(() => {
    if (!running) return;
    let id = 0;
    let t0 = 0;
    let last = -1;
    const step = (t: number) => {
      t0 ||= t;
      const p = Math.min(1, Math.max(0, (t - t0) / 850));
      const n = Math.floor((t - t0) / 55);
      if (n !== last || p >= 1) {
        last = n;
        setRun({ done: p >= 1 ? CHARS.length : Math.floor(p * CHARS.length), roll: n });
      }
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [running]);

  const state = !live ? "fin" : !seen ? "wait" : done >= CHARS.length ? "fin" : "run";
  return (
    <div className="shft-wm" ref={box} style={{ "--n": (Math.max(1.5, EM) / 0.58).toFixed(3) } as CSSProperties}>
      <p className={`shft-word is-${state}`} aria-label={site.name} style={D}>
        <span ref={fit} className="shft-fit" aria-hidden="true">
          {CHARS.map((c, i) => {
            if (c === " ")
              return (
                <span className="shft-sp" key={i}>
                  {" "}
                </span>
              );
            const glyph = state === "run" && i >= done;
            return (
              <span className={`shft-ch${glyph ? " is-g" : ""}`} key={i}>
                <span className="shft-ch-f">{c}</span>
                {glyph ? <span className="shft-ch-g">{GLYPHS[(i * 7 + roll * 5 + ((i * roll) % 3)) % 17]}</span> : null}
              </span>
            );
          })}
        </span>
      </p>
    </div>
  );
}

function FooterSection() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root, 0.08);
  const clock = useClock();
  return (
    <footer ref={root} className="sh sh-sec shft">
      <div className="sh-wrap shft-in">
        <h2 className="sh-sr">Footer</h2>
        <div className="shft-top">
          <div className="shft-id" style={rise(on, 0)}>
            <p className="shft-line" style={D}>
              {[site.descriptor, site.city].filter(Boolean).join(", ")}
            </p>
            <a className="shft-mail" href={WRITE.href} data-cur="write to me" aria-label={`Write to me: ${WRITE.text}`}>
              <span className="sh-lbl" aria-hidden="true">
                Write to me
              </span>
              <span className="shft-mail-a">{WRITE.text}</span>
            </a>
            <p className="shft-status sh-mono">
              <i className="sh-dot" aria-hidden="true" />
              {site.status}
            </p>
          </div>
          <nav className="shft-cols" aria-label="Footer" style={rise(on, 120)}>
            {COLUMNS.map((col) => (
              <div className="shft-col" key={col.t}>
                <p className="sh-lbl" id={`shft-c-${col.t}`}>
                  <span aria-hidden="true">{"// "}</span>
                  {col.t}
                </p>
                <ul aria-labelledby={`shft-c-${col.t}`}>
                  {col.links.map(([l, h]) => (
                    <li key={h}>
                      <a href={h} data-cur="open page">
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="shft-col">
              <p className="sh-lbl" id="shft-s">
                <span aria-hidden="true">{"// "}</span>Elsewhere
              </p>
              <ul aria-labelledby="shft-s">
                {socials.map(({ label: l, href: h }) => (
                  <li key={l}>
                    <a href={h} target="_blank" rel="noopener me" data-cur="open profile">
                      {l}
                      <span className="shft-ext" aria-hidden="true">
                        ↗
                      </span>
                      <span className="sh-sr"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>
        <div className="shft-meta">
          <p className="shft-time sh-mono">
            <i className="sh-dot" aria-hidden="true" />
            <span>Local time{site.city ? `, ${site.city}` : ""}</span>
            <span className="shft-clock sh-num">
              {clock.t ? <time dateTime={clock.t}>{clock.t}</time> : <span aria-hidden="true">--:--</span>}
              {clock.z ? <em> {clock.z}</em> : null}
            </span>
          </p>
          <p className="shft-legal sh-lbl">{site.legal}</p>
        </div>
        <Wordmark root={root} />
      </div>
    </footer>
  );
}

export function Footer() {
  // The source loads every page afresh, so the footer's reveals replay per page.
  const path = usePathname();
  return <FooterSection key={path} />;
}
