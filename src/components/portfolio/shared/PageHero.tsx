"use client";

// Top of the inner pages, with the copy of each.

import { useRef, type CSSProperties } from "react";
import { Btn, D, Eb, Hd } from "../kit/ui";
import { rise, useInView } from "../kit/motion";
import { certifications, experience, projects, site, stack } from "../data/content";
import type { PageKey } from "../page-keys";
import "./PageHero.css";

type Link = { href: string; label: string };
type Copy = {
  eyebrow: string;
  heading: string;
  lead: string;
  primary?: Link;
  ghost?: Link;
  facts?: { label: string; value: string }[];
  commit?: { repo: string; message: string; meta: string };
};

const COPY: Record<PageKey, Copy> = {
  work: {
    eyebrow: "Work",
    heading: "Projects, from ERP to *e-commerce.*",
    lead: "Enterprise systems I have worked on in teams, websites I delivered for freelance clients, and projects I built to learn. Filter by kind or by technology.",
    facts: [
      { label: "projects", value: String(projects.length) },
      { label: "enterprise systems", value: String(projects.filter((p) => p.kind === "Enterprise").length) },
      { label: "freelance websites", value: String(projects.filter((p) => p.kind === "Freelance").length) },
    ],
  },
  about: {
    eyebrow: "About",
    heading: "A developer who likes the *whole* problem.",
    lead: site.tagline,
    primary: { href: "/contact", label: "Get in touch" },
    ghost: { href: "/resume", label: "Read the resume" },
    facts: [
      { label: "years of experience", value: "4+" },
      { label: "companies", value: String(experience.length) },
      { label: "Azure certifications", value: String(certifications.length) },
    ],
  },
  stack: {
    eyebrow: "Stack",
    heading: "The tools behind the *work.*",
    lead: "Languages, frameworks, databases and cloud services I have used in professional and personal projects. Follow a project count to see where.",
    ghost: { href: "/work", label: "See the projects" },
    commit: { repo: "portfolio/stack", message: "feat(stack): .NET 10, Angular 22, Next.js 16", meta: `${stack.length} tools · ${new Set(stack.map((s) => s.group)).size} groups` },
  },
};

export function PageHero({ page }: { page: PageKey }) {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  const c = COPY[page];
  return (
    <section ref={root} className={`sh sh-sec shph is-${c.commit ? "commit" : "none"}`}>
      <div className="sh-grid" aria-hidden="true" style={{ "--gx": "84%", "--gy": "8%" } as CSSProperties} />
      <div className="sh-wrap pg pg-first pg-tight">
        <div className={`pg-top${c.commit ? "" : " is-wide"}`}>
          <div className="pg-top-copy">
            <Eb text={c.eyebrow} on={on} />
            <Hd tag="h1" text={c.heading} on={on} size="clamp(44px,5.4vw,84px)" lh={0.98} delay={70} className="pg-h1" />
            <p className="sh-lead pg-lead" style={rise(on, 220)}>
              {c.lead}
            </p>
            {c.primary || c.ghost ? (
              <div className="pg-btns" style={rise(on, 300)}>
                {c.primary ? <Btn href={c.primary.href} label={c.primary.label} /> : null}
                {c.ghost ? <Btn href={c.ghost.href} label={c.ghost.label} kind="ghost" /> : null}
              </div>
            ) : null}
            {c.facts ? (
              <dl className="pg-facts" style={rise(on, 380)}>
                {c.facts.map((f) => (
                  <div key={f.label}>
                    <dt className="sh-lbl">{f.label}</dt>
                    <dd style={{ ...D, fontVariantNumeric: "tabular-nums lining-nums" }}>{f.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
          {c.commit ? (
            <div className="pg-top-side" style={rise(on, 220, 24)}>
              <div className="sh-commit shph-commit">
                <span className="sh-commit-1">
                  <i aria-hidden="true" />
                  main<em>{c.commit.repo}</em>
                </span>
                <strong>{c.commit.message}</strong>
                <span className="sh-commit-3">{c.commit.meta}</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
