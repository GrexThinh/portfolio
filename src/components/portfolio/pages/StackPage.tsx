"use client";

import { useRef } from "react";
import { projects, projectsUsing, stack } from "../data/content";
import { rise, useInView } from "../kit/motion";
import { D } from "../kit/ui";
import "./StackPage.css";

const GROUPS = [...new Set(stack.map((s) => s.group))].map((name) => ({ name, items: stack.filter((s) => s.group === name) }));

export function StackPage() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  return (
    <section ref={root} className="sh sh-sec shsp">
      <div className="sh-wrap pg">
        <div className="shsp-groups is-first">
          {GROUPS.map((g, gi) => (
            <table className="shsp-t" role="table" style={rise(on, 120 + gi * 80, 16)} key={g.name}>
              <caption>
                <span className="shsp-cap">
                  <span className="shsp-gn sh-mono" aria-hidden="true">
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                  <span className="shsp-gt" style={D}>
                    {g.name}
                  </span>
                  <span className="shsp-gc sh-mono">
                    {g.items.length} {g.items.length === 1 ? "tool" : "tools"}
                  </span>
                </span>
              </caption>
              <thead role="rowgroup">
                <tr role="row">
                  {["Tool", "Projects", "Version", "What I use it for"].map((h) => (
                    <th role="columnheader" scope="col" className="sh-lbl" key={h}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {g.items.map((s) => {
                  const n = projectsUsing(s.name).length;
                  return (
                    <tr role="row" key={s.slug}>
                      <th role="rowheader" scope="row" className="shsp-name" style={D}>
                        {s.name}
                      </th>
                      <td role="cell" className="shsp-yr">
                        {n ? (
                          <>
                            <a className="shsp-yv shsp-to sh-mono" href={`/work?tech=${encodeURIComponent(s.name)}`} data-cur="see projects" aria-label={`${n} ${n === 1 ? "project" : "projects"} with ${s.name}`}>
                              {n} <span aria-hidden="true">→</span>
                            </a>
                            <i className="shsp-bar" aria-hidden="true">
                              <i style={{ width: `${Math.round((n / projects.length) * 100)}%` }} />
                            </i>
                          </>
                        ) : null}
                      </td>
                      <td role="cell" className="shsp-lv sh-mono">
                        {s.version}
                      </td>
                      <td role="cell" className="shsp-line">
                        {s.line}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ))}
        </div>
        <p className="shsp-note sh-lbl" style={rise(on, 300)}>
          Project counts cover the projects on this site, not every system I have worked on.
        </p>
      </div>
    </section>
  );
}
