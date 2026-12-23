"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { certifications, projectHref, projects, site } from "../data/content";
import { useReducedMotion } from "../kit/motion";
import { Btn, Count, M } from "../kit/ui";
import { startHeroSource, type HeroSourceHandle } from "./HeroSource";
import "./Hero.css";

const F: CSSProperties = { fontFamily: "var(--sh-fd)", fontWeight: 600, fontStyle: "normal" };
const FOCUS = { x: 50, y: 50 };
/** [word, accent] per line */
const HEADLINE: [string, boolean?][][] = [
  [["Full-stack"]],
  [["engineer"], ["for"]],
  [["business"], ["software.", true]],
];
const STATS = [
  { v: "4+", l: "Years of experience" },
  { v: String(projects.length), l: "Projects on this site" },
  { v: String(certifications.length), l: "Azure certifications" },
];
const latest = projects[0];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const source = useRef<HeroSourceHandle | null>(null);
  const rm = useReducedMotion();
  const [live, setLive] = useState(false);
  const [isIn, setIsIn] = useState(false);
  const [fine, setFine] = useState(false);
  const [src, setSrc] = useState(false);
  const [label, setLabel] = useState("");

  useEffect(() => {
    let second = 0;
    const id = requestAnimationFrame(() => {
      setLive(true);
      setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches);
      second = requestAnimationFrame(() => setIsIn(true));
    });
    return () => {
      cancelAnimationFrame(id);
      cancelAnimationFrame(second);
    };
  }, []);

  useEffect(() => {
    if (rm || !root.current || !pic.current || !canvas.current) return;
    source.current = startHeroSource(root.current, pic.current, canvas.current, { src: site.picture, focusX: FOCUS.x, focusY: FOCUS.y });
    return () => {
      source.current?.destroy();
      source.current = null;
    };
  }, [rm]);

  // the hero's own cursor, and the magnetic pull on its two keys
  useEffect(() => {
    const section = root.current;
    const cursor = dot.current;
    if (!fine || rm || !section || !cursor) return;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let shown = false;
    let key: HTMLElement | null = null;
    const step = () => {
      x += (tx - x) * 0.28;
      y += (ty - y) * 0.28;
      cursor.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const release = () => {
      if (key) key.style.translate = "";
      key = null;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const box = section.getBoundingClientRect();
      tx = e.clientX - box.left;
      ty = e.clientY - box.top;
      if (!shown) {
        shown = true;
        x = tx;
        y = ty;
        cursor.classList.add("is-on");
      }
      if (!raf) raf = requestAnimationFrame(step);
      const target = e.target as Element;
      setLabel(target.closest("[data-cur]")?.getAttribute("data-cur") ?? "");
      const next = target.closest<HTMLElement>(".shh-key");
      if (key && key !== next) release();
      if (next) {
        key = next;
        const r = next.getBoundingClientRect();
        next.style.translate = `${((e.clientX - r.left - r.width / 2) * 0.16).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * 0.22).toFixed(1)}px`;
      }
    };
    const leave = () => {
      shown = false;
      cursor.classList.remove("is-on");
      release();
    };
    section.addEventListener("pointermove", move);
    section.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      release();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, [fine, rm]);

  const toggle = () => {
    setSrc(!src);
    source.current?.mode(!src);
  };

  let word = 0;
  return (
    <section ref={root} data-sh-hero="true" data-src={src ? "1" : "0"} className={`sh shh${live ? " is-live" : ""}${isIn ? " is-in" : ""}${fine && !rm ? " is-fine" : ""}`}>
      <div className="shh-grid" aria-hidden="true" />
      <div ref={pic} className="shh-pic" data-cur="read source">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="shh-img" src={site.picture} alt={site.pictureAlt} decoding="async" fetchPriority="high" style={{ objectPosition: `${FOCUS.x}% ${FOCUS.y}%` }} />
        <canvas ref={canvas} className="shh-cv" aria-hidden="true" />
      </div>
      <div className="shh-wrap">
        <div className="shh-nav shh-nav-sp" aria-hidden="true" />
        <div className="shh-body">
          <div className="shh-copy">
            <p className="shh-eb" style={M}>
              <span aria-hidden="true">{"//"}</span> {site.name} ({site.nick})
            </p>
            <h1 className="shh-h" style={F}>
              {HEADLINE.map((line, li) => (
                <span className="shh-l" key={li}>
                  {line.map(([text, em]) => (
                    <span key={text}>
                      <span className="shh-w">
                        <span className={em ? "shh-wi shh-em" : "shh-wi"} style={{ transitionDelay: `${120 + 70 * word++}ms` }}>
                          {text}
                        </span>
                      </span>{" "}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <div className="shh-row">
              <p className="shh-sub">I build ERP, CRM and cloud applications with .NET, Angular, React and Azure, from the first requirement to the release.</p>
              <div className="shh-keys">
                <Btn className="shh-key" href="/work" label="See the work" cur="open" />
                <Btn className="shh-key" kind="ghost" href={site.resume} label="View resume" cur="open resume" />
              </div>
            </div>
            <dl className="shh-stats">
              {STATS.map((s, i) => (
                <div className="shh-st" style={{ transitionDelay: `${620 + i * 90}ms` }} key={s.l}>
                  <dt style={M}>{s.l}</dt>
                  <dd style={{ ...F, fontVariantNumeric: "tabular-nums lining-nums" }}>
                    <Count to={s.v} on={isIn} rm={rm} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="shh-hud">
          <button type="button" className="shh-tog" style={M} onClick={toggle} aria-pressed={src} data-cur={src ? "compile" : "decompile"}>
            <i aria-hidden="true">{"{ }"}</i>
            {src ? "View render" : "View source"}
          </button>
          <a className="shh-commit" href={projectHref(latest)} style={M} data-cur="open project">
            <span className="shh-c1">
              <i aria-hidden="true" />
              HEAD → main<em>now</em>
            </span>
            <strong>Building a {latest.name}</strong>
            <span className="shh-c3">{latest.stack.slice(0, 3).join(" · ")}</span>
          </a>
        </div>
      </div>
      <div ref={dot} className="shh-cur" aria-hidden="true">
        <i />
        {label ? <span style={M}>{label}</span> : null}
      </div>
    </section>
  );
}
