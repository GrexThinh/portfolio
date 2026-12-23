"use client";

import { useEffect, useId, useRef } from "react";
import { site } from "../data/content";
import { onTick, rise, useInView, useReducedMotion } from "../kit/motion";
import { D, Eb, More } from "../kit/ui";
import "./About.css";

const STATEMENT =
  "I build business software end to end: I gather requirements, design the solution, write the backend and the frontend, test it and deliver it to the people who use it. My goal is reliable, high-quality software that creates real value.";
const WORDS = STATEMENT.split(" ");
const NOW = [
  { l: "Working at", v: "Restaff - House of Norway" },
  { l: "Building", v: "A CRM and ERP platform for Norway and Sweden" },
  { l: "Exploring", v: "AI-powered development and Playwright" },
  { l: "Based in", v: "Ho Chi Minh City, UTC+7" },
];

export function About() {
  const root = useRef<HTMLElement>(null);
  const statement = useRef<HTMLHeadingElement>(null);
  const on = useInView(root);
  const rm = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  // the statement lights up word by word as it is scrolled through
  useEffect(() => {
    const el = statement.current;
    if (!el || rm) return;
    const words = Array.from(el.querySelectorAll(".shab-w"));
    let visible = true;
    let lit = -1;
    el.classList.add("is-scrub");
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    io.observe(el);
    const stop = onTick(() => {
      if (!visible) return;
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const from = vh * 0.78;
      const p = Math.min(1, Math.max(0, (from - box.top) / Math.max(1, from - vh * 0.46 + box.height)));
      const n = Math.round(p * words.length);
      if (n === lit) return;
      words.forEach((w, i) => w.classList.toggle("is-lit", i < n));
      lit = n;
    });
    return () => {
      stop();
      io.disconnect();
      el.classList.remove("is-scrub");
      words.forEach((w) => w.classList.remove("is-lit"));
    };
  }, [rm]);

  return (
    <section ref={root} className="sh sh-sec shab" aria-labelledby={`shab-h-${id}`}>
      <div className="sh-wrap sh-pad">
        <div className="shab-top">
          <div className="shab-copy">
            <Eb text="About" on={on} />
            <h2 ref={statement} id={`shab-h-${id}`} className="shab-st" style={{ ...D, ...rise(on, 80, 14) }}>
              <span className="sh-sr">{STATEMENT}</span>
              <span aria-hidden="true">
                {WORDS.map((w, i) => (
                  <span key={i}>
                    <span className={`shab-w${i === WORDS.length - 1 ? " is-acc" : ""}`}>{w}</span>{" "}
                  </span>
                ))}
              </span>
            </h2>
          </div>
          <figure className="shab-fig" style={rise(on, 240, 22)}>
            <span className="sh-pic" style={{ aspectRatio: "4/5", borderRadius: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={site.picture} alt={site.pictureAlt} width={400} height={400} loading="lazy" decoding="async" draggable={false} style={{ objectPosition: "46% 50%" }} />
            </span>
            <figcaption className="sh-lbl">
              <i className="shab-tick" aria-hidden="true" />
              {[site.name, site.city].filter(Boolean).join(" · ")}
            </figcaption>
          </figure>
        </div>
        <div className="shab-now" style={rise(on, 320)}>
          <p className="shab-nowhd sh-mono">
            <span className="shab-nowl">
              <i className="sh-dot" aria-hidden="true" />
              Now
            </span>
          </p>
          <dl className="shab-list">
            {NOW.map((n) => (
              <div className="shab-row" key={n.l}>
                <dt className="sh-lbl">{n.l}</dt>
                <dd>{n.v}</dd>
              </div>
            ))}
          </dl>
          <div className="shab-more">
            <More href="/about" label="More about me" cur="read more" />
          </div>
        </div>
      </div>
    </section>
  );
}
