"use client";

import { useId, useRef } from "react";
import { projectHref, projects } from "../data/content";
import { rise, useInView } from "../kit/motion";
import { Btn, Chip, D } from "../kit/ui";
import { accentLast, Md, NextPlate, PageTop, Pic } from "./CaseMd";
import "./Case.css";

export function Case({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  const id = "cs" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const index = Math.max(0, projects.findIndex((x) => x.slug === slug));
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  const facts = [
    { l: "For", v: p.client },
    { l: "Role", v: p.role },
    { l: "Time", v: p.period === p.kind ? "" : p.period },
    { l: "Team", v: p.team },
    { l: "Kind", v: p.kind },
  ].filter((f) => f.v);
  const parts = [
    { t: "Overview", x: p.overview },
    { t: p.team ? "What we built" : "What I built", x: p.work },
    { t: "Outcome", x: p.outcome },
  ].filter((x) => x.x);

  return (
    <section ref={root} className="sh sh-sec shcs">
      <div className="sh-wrap pg pg-first">
        <PageTop
          on={on}
          eyebrow={`${p.kind} project`}
          heading={accentLast(p.name)}
          lead={p.line}
          crumb={{ l: "Work", h: "/work" }}
          here={p.name}
          buttons={
            p.live || p.repo ? (
              <>
                {p.live ? <Btn href={p.live} label="Visit the live site" cur="open site" /> : null}
                {p.repo ? <Btn href={p.repo} label="Read the code" kind={p.live ? "ghost" : "solid"} cur="open repo" /> : null}
              </>
            ) : undefined
          }
        />
        <div className="shcs-metric sh-plate is-bare" style={rise(on, 380, 22)}>
          <dl className="shcs-facts" style={{ ["--n" as string]: facts.length }}>
            {facts.map((f) => (
              <div key={f.l}>
                <dt className="sh-lbl">{f.l}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="shcs-lead" style={rise(on, 460, 24)}>
          <figure className="pg-pic sh-plate">
            <Pic project={p} alt={p.alt || `Main modules: ${p.flow.join(", ")}`} ratio="16/9" eager />
          </figure>
        </div>
        <div className="shcs-parts">
          {parts.map((part, i) => (
            <section className="shcs-part" aria-labelledby={`${id}-p${i}`} key={part.t}>
              <div className="shcs-part-h">
                <span className="sh-mono" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 id={`${id}-p${i}`} style={D}>
                  {part.t}
                </h2>
              </div>
              <Md text={part.x} idp={id + i} />
            </section>
          ))}
        </div>
        <div className="shcs-part shcs-stack">
          <div className="shcs-part-h">
            <h2 style={D}>Built with</h2>
          </div>
          <p className="shcs-chips">
            {p.stack.map((s) => (
              <Chip key={s} t={s} />
            ))}
          </p>
        </div>
        <div className="shcs-next">
          <NextPlate href={projectHref(next)} label="Next project" title={next.name} line={next.line} meta={next.kind} on={on} cur="open project" />
        </div>
      </div>
    </section>
  );
}
