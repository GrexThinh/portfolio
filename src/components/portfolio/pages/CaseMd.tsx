"use client";

// Page kit markup shared by the work / writing / lab sections: light Markdown (with TOC ids and code
// blocks), crumb + page top, picture plate, next plate and the filter chips. CSS: styles/pages.css.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { site, type Project } from "../data/content";
import { Cover } from "../shared/Cover";
import { rise } from "../kit/motion";
import { Arrow, D, Eb, Hd, Pick } from "../kit/ui";

/* ---------- Markdown ---------- */

/** **bold**, `code` and [links](url). */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const ext = /^https?:\/\//.test(link[2]);
      return (
        <a key={i} href={link[2]} target={ext ? "_blank" : undefined} rel={ext ? "noopener" : undefined}>
          {link[1]}
        </a>
      );
    }
    return part;
  });
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "part";

export type TocItem = { id: string; t: string };

/** The "## " headings outside code fences, with unique ids. */
export function mdToc(text: string, idp: string): TocItem[] {
  const items: TocItem[] = [];
  let fence = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) fence = !fence;
    else if (!fence && line.startsWith("## ")) {
      const t = line.slice(3).trim();
      const base = (idp ? idp + "-" : "") + slugify(t);
      let id = base;
      let n = 2;
      while (items.some((x) => x.id === id)) id = `${base}-${n++}`;
      items.push({ id, t });
    }
  }
  return items;
}

export function CodeBlock({ code, lang = "", label = "" }: { code: string; lang?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const src = code.replace(/\n+$/, "");
  const copy = () => {
    try {
      void navigator.clipboard.writeText(src).catch(() => {});
    } catch {}
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <figure className="pg-code">
      <figcaption>
        {lang ? <span className="sh-lbl">{lang}</span> : <span />}
        <button type="button" className="pg-code-cp sh-inring" onClick={copy} data-cur="copy code">
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </figcaption>
      <pre tabIndex={0} data-gate-skip="true" className="sh-inring" aria-label={label || lang || "code"}>
        <code>
          {src.split("\n").map((line, i) => (
            <span key={i} className={/^\s*(\/\/|#|\/\*|\*|--)/.test(line) ? "is-c" : undefined}>
              {line + "\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

export function Md({ text, idp }: { text: string; idp: string }) {
  const out: ReactNode[] = [];
  const toc = mdToc(text, idp);
  let ul: string[] = [];
  let ol: string[] = [];
  let code: string[] | null = null;
  let lang = "";
  let h = 0;
  const flushLists = () => {
    if (ul.length) {
      out.push(
        <ul key={out.length}>
          {ul.map((x, i) => (
            <li key={i}>{inline(x)}</li>
          ))}
        </ul>,
      );
      ul = [];
    }
    if (ol.length) {
      out.push(
        <ol key={out.length}>
          {ol.map((x, i) => (
            <li key={i}>{inline(x)}</li>
          ))}
        </ol>,
      );
      ol = [];
    }
  };
  const flushCode = () => {
    if (!code) return;
    out.push(<CodeBlock key={out.length} code={code.join("\n")} lang={lang} />);
    code = null;
    lang = "";
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      if (code) flushCode();
      else {
        flushLists();
        code = [];
        lang = line.slice(3).trim();
      }
      continue;
    }
    if (code) {
      code.push(raw.replace(/\s+$/, ""));
      continue;
    }
    if (!line) {
      flushLists();
      continue;
    }
    if (line.startsWith("- ")) {
      if (ol.length) flushLists();
      ul.push(line.slice(2));
      continue;
    }
    const num = line.match(/^\d+[.)]\s+(.*)$/);
    if (num) {
      if (ul.length) flushLists();
      ol.push(num[1]);
      continue;
    }
    flushLists();
    if (line.startsWith("### "))
      out.push(
        <h3 key={out.length} style={D}>
          {line.slice(4)}
        </h3>,
      );
    else if (line.startsWith("## "))
      out.push(
        <h2 key={out.length} id={toc[h++]?.id} tabIndex={-1} style={D}>
          {line.slice(3)}
        </h2>,
      );
    else if (line.startsWith("> ")) out.push(<blockquote key={out.length}>{inline(line.slice(2))}</blockquote>);
    else out.push(<p key={out.length}>{inline(line)}</p>);
  }
  flushCode();
  flushLists();
  return <div className="sh-md pg-md">{out}</div>;
}

/* ---------- page top ---------- */

/** Last word of a title turns blue (only when there is more than one word). */
export const accentLast = (s: string) => (/\s/.test(s.trim()) ? s.trim().replace(/(\S+)\s*$/, "*$1*") : s.trim());

export function PageTop({
  on,
  eyebrow,
  heading,
  lead,
  crumb,
  here,
  size = "clamp(44px,5.4vw,84px)",
  buttons,
  facts,
  children,
}: {
  on: boolean;
  eyebrow: string;
  heading: string;
  lead: string;
  crumb: { l: string; h: string };
  here: string;
  size?: string;
  buttons?: ReactNode;
  facts?: { v: string; l: string }[];
  children?: ReactNode;
}) {
  return (
    <div className={`pg-top${children ? "" : " is-wide"}`}>
      <div className="pg-top-copy">
        <nav className="pg-crumb" aria-label={`${crumb.l} / ${here}`} style={rise(on, 0, 10)}>
          <ol>
            <li>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" aria-label={site.name} data-cur="go home">
                ~
              </a>
            </li>
            <li>
              <a href={crumb.h} data-cur="go up">
                {crumb.l}
              </a>
            </li>
            <li aria-current="page">
              <span>{here}</span>
            </li>
          </ol>
        </nav>
        <Eb text={eyebrow} on={on} />
        <Hd tag="h1" text={heading} on={on} size={size} lh={0.98} delay={70} className="pg-h1" />
        {lead ? (
          <p className="sh-lead pg-lead" style={rise(on, 220)}>
            {lead}
          </p>
        ) : null}
        {buttons ? (
          <div className="pg-btns" style={rise(on, 300)}>
            {buttons}
          </div>
        ) : null}
        {facts?.length ? (
          <dl className="pg-facts" style={rise(on, 380)}>
            {facts.map((f) => (
              <div key={f.l}>
                <dt className="sh-lbl">{f.l}</dt>
                <dd style={{ ...D, fontVariantNumeric: "tabular-nums lining-nums" }}>{f.v}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      {children ? (
        <div className="pg-top-side" style={rise(on, 220, 24)}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- pictures, next plate, filter ---------- */

export function Pic({ project, alt, ratio, eager = false, className, children }: { project: Project; alt?: string; ratio: string; eager?: boolean; className?: string; children?: ReactNode }) {
  return (
    <span className={`sh-pic${className ? " " + className : ""}`} style={{ aspectRatio: ratio, borderRadius: 9 }}>
      <Cover project={project} alt={alt} eager={eager} />
      {children}
    </span>
  );
}

export function NextPlate({ href, label, title, line, meta, on, cur }: { href: string; label: string; title: string; line: string; meta: string; on: boolean; cur: string }) {
  return (
    <a className="pg-next sh-plate" href={href} data-cur={cur} style={rise(on, 0, 22)} aria-label={`${label}: ${title}`}>
      <span className="pg-next-l sh-lbl">
        <i aria-hidden="true" />
        {label}
        {meta ? <em>{meta}</em> : null}
      </span>
      <span className="pg-next-t" style={D}>
        {title}
      </span>
      {line ? <span className="pg-next-p">{line}</span> : null}
      <b className="pg-next-a" aria-hidden="true">
        <Arrow s={18} w="2" />
      </b>
    </a>
  );
}

/** "All" plus one chip per value, with counts. Pressing the active chip clears it. */
export function Filter({ label, values, total = values.length, value, onChange }: { label: string; values: string[]; total?: number; value: string; onChange: (v: string) => void }) {
  const options = [...new Set(values.filter(Boolean))];
  if (options.length < 2) return null;
  return (
    <div className="pg-filter" role="group" aria-label={label}>
      <Pick label="All" on={!value} onClick={() => onChange("")} count={total} cur="show all" />
      {options.map((o) => (
        <Pick key={o} label={o} on={value === o} onClick={() => onChange(value === o ? "" : o)} count={values.filter((v) => v === o).length} cur="filter" />
      ))}
    </div>
  );
}
