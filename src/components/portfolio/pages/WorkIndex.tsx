"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { projectHref, projects, projectsUsing, stack } from "../data/content";
import { rise, useInView } from "../kit/motion";
import { Arrow, Btn, Chip, D } from "../kit/ui";
import { Filter, Pic } from "./CaseMd";
import "./WorkIndex.css";

const pad = (n: number) => String(n).padStart(2, "0");
const COMMON = stack.map((s) => s.name).filter((name) => projectsUsing(name).length > 1);

/* The technology filter lives in the URL (?tech=Angular), so the stack page can link to it.
   The static HTML holds the full list; the filter applies once the page runs in the browser. */
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("popstate", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("popstate", fn);
  };
};
const readTech = () => {
  const tech = new URLSearchParams(window.location.search).get("tech") ?? "";
  return projectsUsing(tech).length ? tech : "";
};
const writeTech = (tech: string) => {
  window.history.replaceState(null, "", tech ? `?tech=${encodeURIComponent(tech)}` : window.location.pathname);
  listeners.forEach((fn) => fn());
};

export function WorkIndex() {
  const tech = useSyncExternalStore(subscribe, readTech, () => "");
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  const [kind, setKind] = useState("");
  const [touched, setTouched] = useState(false);
  const ofKind = projects.filter((p) => !kind || p.kind === kind);
  const shown = ofKind.filter((p) => !tech || p.stack.includes(tech));
  const options = tech && !COMMON.includes(tech) ? [...COMMON, tech] : COMMON;

  const setTech = (v: string) => {
    setTouched(true);
    writeTech(v);
  };
  const clear = () => {
    setKind("");
    setTech("");
  };

  return (
    <section ref={root} className="sh sh-sec shwi">
      <div className="sh-wrap pg pg-flush">
        <div className="shwi-bar" style={rise(on, 0)}>
          <Filter
            label="Filter by kind"
            values={projects.map((p) => p.kind)}
            value={kind}
            onChange={(v) => {
              setTouched(true);
              setKind(v);
            }}
          />
          <p className="shwi-count sh-mono" role="status">
            <b>{pad(shown.length)}</b>
            {kind || tech ? ` of ${pad(projects.length)}` : ""} projects
          </p>
        </div>
        <div className="shwi-tech" style={rise(on, 60)}>
          <p className="sh-lbl" aria-hidden="true">
            Technology
          </p>
          <Filter label="Filter by technology" values={options.flatMap((o) => ofKind.filter((p) => p.stack.includes(o)).map(() => o))} total={ofKind.length} value={tech} onChange={setTech} />
        </div>
        {shown.length ? null : (
          <div className="shwi-none">
            <p>No {kind.toLowerCase()} project here uses {tech}.</p>
            <Btn label="Clear the filters" kind="ghost" onClick={clear} cur="clear" />
          </div>
        )}
        <ul className="shwi-grid" aria-label="Projects">
          {shown.map((p, i) => (
            <li
              key={`${kind}-${tech}-${p.slug}`}
              className={`shwi-li${touched ? " is-in" : ""}`}
              style={touched ? { animationDelay: `${Math.min(i, 5) * 45}ms` } : rise(on, 120 + Math.min(i, 3) * 70, 22)}
            >
              <article className="shwi-card sh-plate">
                <Pic project={p} ratio="16/10" eager={i < 2} className="shwi-pic">
                  <span className="shwi-kind">
                    <Chip t={p.kind} tone="fill" />
                  </span>
                </Pic>
                <div className="shwi-body">
                  <p className="shwi-meta sh-lbl">
                    <span>{p.client}</span>
                    {p.team ? <span className="shwi-role">team of {p.team}</span> : null}
                  </p>
                  <h2 className="shwi-name" style={D}>
                    <a className="shwi-link" href={projectHref(p)} data-cur="open project">
                      {p.name}
                    </a>
                  </h2>
                  <p className="shwi-line">{p.line}</p>
                  <div className="shwi-foot">
                    <p className="shwi-stack">
                      {p.stack.slice(0, 5).map((s) => (
                        <Chip key={s} t={s} tone={s === tech ? "acc" : undefined} />
                      ))}
                    </p>
                    <span className="shwi-open sh-mono" aria-hidden="true">
                      View
                      <Arrow s={13} w="2" />
                    </span>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
