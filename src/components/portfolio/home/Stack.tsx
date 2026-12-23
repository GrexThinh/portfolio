"use client";

import { useId, useRef, useState, type CSSProperties } from "react";
import { projects, projectsUsing, stack } from "../data/content";
import { rise, useInView, useReducedMotion } from "../kit/motion";
import { Chip, D, Eb, Hd, More } from "../kit/ui";
import "./Stack.css";

const keys = stack.map((k) => ({ ...k, used: projectsUsing(k.name) }));
const groups = [...new Set(keys.map((k) => k.group))].map((name) => ({
  name,
  items: keys.map((k, i) => ({ ...k, i })).filter((k) => k.group === name),
}));
const unit = (n: number) => (n === 1 ? "project on this site" : "projects on this site");
const pad = (n: number) => String(n).padStart(2, "0");

export function Stack() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  const rm = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [sel, setSel] = useState(0);

  return (
    <section ref={root} className={`sh sh-sec shst${rm ? " is-rm" : ""}`}>
      <div className="sh-wrap sh-pad">
        <div className="shst-top">
          <div className="sh-headblock">
            <Eb text="The stack" on={on} />
            <Hd text="The tools I *build* with." on={on} delay={60} />
            <p className="sh-lead" style={rise(on, 200)}>
              Point at a key, or tab across the board, to see the versions I work with, what I use it for and how many of my projects run on it.
            </p>
          </div>
          <div className="shst-side" style={rise(on, 260)}>
            <p className="sh-lbl shst-count">
              {keys.length} tools · {groups.length} groups
            </p>
            <More href="/stack" label="The full stack" cur="open stack" />
          </div>
        </div>
        <div className="shst-main">
          <div className="shst-board sh-plate is-well" role="group" aria-label="The stack, one key per tool" style={rise(on, 300)}>
            {groups.map((g, gi) => (
              <div className="shst-row" style={{ "--r": gi } as CSSProperties} key={g.name}>
                <p className="shst-g sh-lbl" id={`shst-g-${id}-${gi}`}>
                  <span>{g.name}</span>
                  <em>{pad(g.items.length)}</em>
                </p>
                <ul className="shst-keys" aria-labelledby={`shst-g-${id}-${gi}`}>
                  {g.items.map((k) => (
                    <li key={k.slug} style={rise(on, 300 + Math.min(k.i, 20) * 14, 10)}>
                      <button
                        type="button"
                        className={`shst-key${k.i === sel ? " is-on" : ""}`}
                        aria-pressed={k.i === sel}
                        aria-controls={`shst-out-${id}`}
                        data-cur="show key"
                        aria-label={[k.name, k.version && `version ${k.version}`, k.used.length ? `${k.used.length} ${unit(k.used.length)}` : "", k.line].filter(Boolean).join(". ")}
                        onClick={() => setSel(k.i)}
                        onFocus={() => setSel(k.i)}
                        onPointerEnter={(e) => {
                          if (e.pointerType === "mouse") setSel(k.i);
                        }}
                      >
                        <span className="shst-kl" aria-hidden="true">
                          {k.version ? `v${k.version}` : "\u00A0"}
                        </span>
                        <span className="shst-kn" aria-hidden="true">
                          {k.name}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="shst-out sh-plate" id={`shst-out-${id}`} aria-label="Selected key" style={rise(on, 380)}>
            <div className="sh-swap shst-swap">
              {keys.map((k, i) => (
                <div className={`shst-o${i === sel ? " is-on" : ""}`} aria-hidden={i !== sel || undefined} key={k.slug}>
                  <p className="shst-ot">
                    <span className="sh-lbl">
                      key {pad(i + 1)} of {pad(keys.length)}
                    </span>
                    <Chip t={k.group} />
                  </p>
                  <p className="shst-on" style={D}>
                    {k.name}
                  </p>
                  {k.used.length ? (
                    <div className="shst-oy">
                      <p className="shst-yn">
                        <b style={D} className="sh-num">
                          {k.used.length}
                        </b>
                        <span className="sh-lbl">{unit(k.used.length)}</span>
                      </p>
                      <div className="shst-bar" aria-hidden="true">
                        <i style={{ width: `${(k.used.length / projects.length) * 100}%` }} />
                      </div>
                    </div>
                  ) : null}
                  {k.version ? (
                    <p className="shst-lv sh-mono">
                      <span>Versions</span>
                      <b>{k.version}</b>
                    </p>
                  ) : null}
                  {k.line ? <p className="shst-ol">{k.line}</p> : null}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
