"use client";

import { useRef } from "react";
import { site } from "../data/content";
import { rise, useInView, useReducedMotion } from "../kit/motion";
import { D, Eb } from "../kit/ui";
import "./Marks.css";

const TOOLS = [".NET", "Angular", "React", "Next.js", "TypeScript", "C#", "Azure", "SQL Server", "Playwright", "Tailwind CSS"];
// one set repeats the list until it holds at least 10 names; duration = names * 26 / speed (the source's speed is 5)
const SET = Array.from({ length: Math.max(1, Math.ceil(10 / TOOLS.length)) }, () => TOOLS).flat();
const DURATION = Math.round(((SET.length * 26) / 5) * 10) / 10;

export function Marks() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root, 0.3);
  const run = !useReducedMotion();
  const facts = [
    { l: "status", v: site.status, live: true },
    { l: "timezone", v: `${site.city} · UTC+7` },
    { l: "education", v: "BSc Computer Science" },
  ].filter((f) => f.v);
  const set = (names: string[], key: string) => (
    <span className="shmk-set" aria-hidden="true" key={key}>
      {names.map((name, i) => (
        <span className="shmk-mark" style={D} key={i}>
          {name}
          <i aria-hidden="true">/</i>
        </span>
      ))}
    </span>
  );
  return (
    <section ref={root} className="sh sh-sec shmk">
      <div className="sh-wrap shmk-in">
        <div className="shmk-top">
          <Eb text="Working with" on={on} className="shmk-lbl" />
          <p className="sh-sr">Working with: {TOOLS.join(", ")}</p>
          <div className={`shmk-view${run ? " is-run" : ""}`} style={{ ...rise(on, 120, 10), ["--dur" as string]: `${DURATION}s` }}>
            <div className="shmk-track" data-gate-skip="">
              {set(run ? SET : TOOLS, "a")}
              {run ? set(SET, "b") : null}
            </div>
          </div>
        </div>
        <ul className="shmk-facts sh-mono" style={rise(on, 220, 10)}>
          {facts.map((f) => (
            <li key={f.l}>
              {f.live ? <i className="sh-dot" aria-hidden="true" /> : null}
              <span className="shmk-k">{f.l}</span>
              <span className="shmk-v">{f.v}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
