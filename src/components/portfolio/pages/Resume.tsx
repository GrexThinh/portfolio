"use client";

import { useRef } from "react";
import { certifications, education, experience, languages, projectHref, projects, site, socials, stack } from "../data/content";
import { rise, useInView } from "../kit/motion";
import { Btn, D, Eb, Hd } from "../kit/ui";
import "./Resume.css";

const GROUPS = [...new Set(stack.map((s) => s.group))].map((name) => ({ name, items: stack.filter((s) => s.group === name) }));

const print = () => window.print();

const H2 = ({ text, id }: { text: string; id: string }) => (
  <h2 className="shre-h2" id={id}>
    <span aria-hidden="true">{"//"}</span> {text}
  </h2>
);

const Dot = () => <span aria-hidden="true"> · </span>;

function Entries({ items }: { items: { title: string; place: string; when: string; note?: string }[] }) {
  return (
    <ul className="shre-items">
      {items.map((e) => (
        <li key={e.title}>
          <span className="shre-it">{e.title}</span>
          <span className="shre-ip">
            {e.place}
            <Dot />
            {e.when}
            {e.note ? (
              <>
                <Dot />
                {e.note}
              </>
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Resume() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  return (
    <section ref={root} className="sh sh-sec shre">
      <div className="sh-wrap pg pg-first">
        <header className="shre-top">
          <div className="shre-id">
            <Eb text="Resume" on={on} className="shre-np" />
            <Hd tag="h1" text={site.name.replace(/(\S+)\s*$/, "*$1*")} on={on} size="clamp(44px,5.4vw,84px)" lh={0.98} delay={70} className="pg-h1 shre-h1" />
            <p className="shre-desc" style={{ ...D, ...rise(on, 200) }}>
              {site.descriptor}
            </p>
          </div>
          <div className="shre-meta" style={rise(on, 260)}>
            <dl className="shre-contact">
              <div>
                <dt className="sh-lbl">City</dt>
                <dd>{site.city}</dd>
              </div>
              {site.email ? (
                <div>
                  <dt className="sh-lbl">Email</dt>
                  <dd>
                    <a href={`mailto:${site.email}`} data-cur="write email">
                      {site.email}
                    </a>
                  </dd>
                </div>
              ) : null}
              {socials.map((s) => (
                <div key={s.label}>
                  <dt className="sh-lbl">{s.label}</dt>
                  <dd>
                    <a href={s.href} target="_blank" rel="noopener" data-cur="open profile">
                      {s.href.replace(/^https:\/\/(www\.)?/, "")}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="shre-btns shre-np">
              <Btn label="Print or save as PDF" kind="ghost" icon="down" onClick={print} cur="save pdf" />
            </div>
          </div>
        </header>

        <div className="shre-sheet sh-plate" style={rise(on, 320, 22)}>
          <div className="shre-main">
            <p className="shre-sum">{site.tagline}</p>
            <section className="shre-blk" aria-labelledby="shre-e">
              <H2 text="Experience" id="shre-e" />
              <ol className="shre-jobs">
                {experience.map((job) => (
                  <li className="shre-job" key={job.slug}>
                    <p className="shre-when sh-mono">{[...new Set([job.from, job.to].filter(Boolean))].join(" to ")}</p>
                    <div className="shre-jb">
                      <h3 style={D}>{job.role}</h3>
                      <p className="shre-co">
                        {job.company}
                        <Dot />
                        {job.city}
                      </p>
                      <p className="shre-line">{job.line}</p>
                      <ul className="shre-tags" aria-label="Skills">
                        {job.stack.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <section className="shre-blk" aria-labelledby="shre-p">
              <H2 text="Selected projects" id="shre-p" />
              <ul className="shre-items">
                {projects.slice(0, 6).map((p) => (
                  <li key={p.slug}>
                    <a className="shre-it" href={projectHref(p)} data-cur="open project">
                      {p.name}
                    </a>
                    <span className="shre-line">{p.line}</span>
                    <span className="shre-ip">{p.stack.slice(0, 6).join(", ")}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="shre-side">
            <section className="shre-blk" aria-labelledby="shre-s">
              <H2 text="Skills" id="shre-s" />
              <dl className="shre-skills">
                {GROUPS.map((g) => (
                  <div key={g.name}>
                    <dt className="sh-lbl">{g.name}</dt>
                    <dd>
                      <ul className="shre-tags">
                        {g.items.map((s) => (
                          <li key={s.slug}>{s.name}</li>
                        ))}
                      </ul>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="shre-blk" aria-labelledby="shre-c">
              <H2 text="Certifications" id="shre-c" />
              <ul className="shre-items">
                {certifications.map((c) => (
                  <li key={c.name}>
                    <a className="shre-it" href={c.href} target="_blank" rel="noopener" data-cur="verify">
                      {c.name}
                    </a>
                    <span className="shre-ip">Microsoft Certified</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="shre-blk" aria-labelledby="shre-d">
              <H2 text="Education" id="shre-d" />
              <Entries items={education} />
            </section>
            <section className="shre-blk" aria-labelledby="shre-l">
              <H2 text="Languages" id="shre-l" />
              <ul className="shre-items is-pairs">
                {languages.map(([name, level]) => (
                  <li key={name}>
                    <span className="shre-it">{name}</span>
                    <span className="shre-ip">{level}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
