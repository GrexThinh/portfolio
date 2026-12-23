"use client";

// Shared visual primitives (the source kit's Hd / Eb / Btn / Chip / Pick / Diff / Cmp / Count / More).
// Their CSS lives in styles/base.css. Internal links are plain <a>: chrome/PageTransition intercepts them.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { scrollToHash, useCompile, useCount } from "./motion";

/** Display face as the source set it inline on every heading. */
export const D: CSSProperties = {
  fontFamily: "var(--sh-fd)",
  fontWeight: 600,
  fontStyle: "normal",
  letterSpacing: "-.045em",
};
/** Mono face (inline in the source on mono UI). */
export const M: CSSProperties = { fontFamily: "var(--sh-fm)", fontWeight: 500 };

export const Arrow = ({ s = 15, w = "2.2" }: { s?: number; w?: string }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Down = ({ s = 15 }: { s?: number }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v13M6 12l6 6 6-6M5 21h14" />
  </svg>
);

type Word = { t: string; tail: string; acc: boolean };
/** "*word*" marks blue words; trailing punctuation stays outside the accent. */
function words(line: string): Word[] {
  return String(line || "")
    .replace(/\*([^*]+)\*/g, (_, inner: string) =>
      inner
        .trim()
        .split(/\s+/)
        .map((w) => {
          const m = w.match(/^(.*?)([.,!?;:’']*)$/);
          return m && m[1] ? `*${m[1]}*${m[2]}` : w;
        })
        .join(" "),
    )
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const m = w.match(/^\*(.+?)\*([.,!?;:’']*)$/);
      return m ? { t: m[1], tail: m[2], acc: true } : { t: w.replace(/\*/g, ""), tail: "", acc: false };
    });
}
export const plain = (s: string) =>
  String(s || "")
    .replace(/\*/g, "")
    .replace(/\s*\|\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Section heading. "|" starts a new line, "*word*" turns blue. Each word rises from a clip, 45ms apart.
 * tag="h1" also plays from the server HTML via CSS (.is-ssr), paused while the loader holds the page.
 */
export function Hd({
  text,
  on,
  tag = "h2",
  size = "clamp(40px,4.3vw,64px)",
  lh = 1,
  delay = 0,
  step = 45,
  style,
  className,
}: {
  text: string;
  on: boolean;
  tag?: "h1" | "h2" | "h3";
  size?: string;
  lh?: number;
  delay?: number;
  step?: number;
  style?: CSSProperties;
  className?: string;
}) {
  if (!String(text || "").trim()) return null;
  const Tag = tag;
  let i = 0;
  return (
    <Tag
      className={`sh-hd${on ? " is-on" : ""}${tag === "h1" ? " is-ssr" : ""}${className ? " " + className : ""}`}
      aria-label={plain(text)}
      style={{ ...D, ["--hs" as string]: size, lineHeight: lh, ...style }}
    >
      {String(text)
        .split("|")
        .map((line, li) => (
          <span className="sh-hd-l" aria-hidden="true" key={li}>
            {words(line).map((w, wi) => {
              const d = delay + i++ * step;
              return (
                <span className="sh-hd-w" key={wi}>
                  <span className={`sh-hd-i${w.acc ? " is-acc" : ""}`} style={{ transitionDelay: `${d}ms`, ["--dl" as string]: `${d}ms` }}>
                    {w.t}
                    {w.tail}
                  </span>{" "}
                </span>
              );
            })}
          </span>
        ))}
    </Tag>
  );
}

/** Mono eyebrow with a blue "//" in front. */
export function Eb({ text, on, delay = 0, style, className }: { text: string; on: boolean; delay?: number; style?: CSSProperties; className?: string }) {
  const t = String(text || "")
    .replace(/^\s*\/\/\s*/, "")
    .trim();
  if (!t) return null;
  return (
    <p className={`sh-eb${on ? " is-on" : ""}${className ? " " + className : ""}`} style={{ ...M, transitionDelay: `${delay}ms`, ...style }}>
      <span aria-hidden="true">{"//"}</span> {t}
    </p>
  );
}

/** The hero's keys: solid (blue) / ghost / quiet. Solid gets the sliding double arrow by default. */
export function Btn({
  href,
  label,
  kind = "solid",
  icon,
  cur,
  onClick,
  ariaLabel,
  className,
  style,
  disabled,
  type,
}: {
  href?: string;
  label: ReactNode;
  kind?: "solid" | "ghost" | "quiet";
  icon?: "arrow" | "down" | "none";
  cur?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  type?: "button" | "submit";
}) {
  const ic = kind === "quiet" ? "none" : icon || (kind === "solid" ? "arrow" : "none");
  const cls = `sh-btn sh-${kind}${ic === "none" ? "" : " has-a"}${className ? " " + className : ""}`;
  const inner = (
    <>
      <span className="sh-btn-l">{label}</span>
      {ic === "none" ? null : (
        <b className={`sh-btn-a is-${ic}`} aria-hidden="true">
          {ic === "down" ? (
            <Down />
          ) : (
            <>
              <Arrow />
              <Arrow />
            </>
          )}
        </b>
      )}
    </>
  );
  if (!href)
    return (
      <button type={type || (onClick ? "button" : "submit")} className={cls} data-cur={cur || "go"} onClick={onClick} aria-label={ariaLabel} disabled={disabled} style={style}>
        {inner}
      </button>
    );
  const ext = /^https?:\/\//.test(href);
  return (
    <a
      className={cls}
      data-cur={cur || "open"}
      href={href}
      target={ext ? "_blank" : undefined}
      rel={ext ? "noopener" : undefined}
      onClick={onClick || ((e) => scrollToHash(e, href))}
      aria-label={ariaLabel}
      style={style}
    >
      {inner}
    </a>
  );
}

/** Numbered mono link: "08 All projects ->". */
export function More({ href, n, label, cur = "open", className, style }: { href: string; n?: string; label: string; cur?: string; className?: string; style?: CSSProperties }) {
  return (
    <a className={`sh-more${className ? " " + className : ""}`} href={href} data-cur={cur} style={style} onClick={(e) => scrollToHash(e, href)}>
      {n ? (
        <span className="sh-more-n" aria-hidden="true">
          {n}
        </span>
      ) : null}
      <span className="sh-more-l">{label}</span>
      <Arrow s={14} w="2" />
    </a>
  );
}

export function Chip({ t, tone, dot, className }: { t: ReactNode; tone?: "acc" | "mut" | "fill" | "vio"; dot?: boolean; className?: string }) {
  if (t === null || t === undefined || (typeof t === "string" && !t.trim())) return null;
  return (
    <span className={`sh-chip${tone ? " is-" + tone : ""}${className ? " " + className : ""}`}>
      {dot ? <i aria-hidden="true" /> : null}
      {t}
    </span>
  );
}

export function Pick({ label, on, onClick, count, cur }: { label: ReactNode; on: boolean; onClick: () => void; count?: ReactNode; cur?: string }) {
  return (
    <button type="button" className={`sh-pick${on ? " is-on" : ""}`} aria-pressed={on} onClick={onClick} data-cur={cur || (on ? "picked" : "pick")}>
      {label}
      {count !== undefined && count !== "" ? <em>{count}</em> : null}
    </button>
  );
}

/** Old value struck by a cyan rule -> new value in blue. Plays once when `on`. */
export function Diff({ from, to, on, delay = 0, className, style }: { from: string; to: string; on: boolean; delay?: number; className?: string; style?: CSSProperties }) {
  const a = String(from || "").trim();
  const b = String(to || "").trim();
  if (!a && !b) return null;
  return (
    <span className={`sh-diff${on ? " is-on" : ""}${className ? " " + className : ""}`} style={{ ["--dl" as string]: `${delay}ms`, ...style }}>
      {a ? (
        <s>
          <span className="sh-sr">from </span>
          {a}
        </s>
      ) : null}
      {a && b ? <i aria-hidden="true">→</i> : null}
      {b ? (
        <b>
          {a ? <span className="sh-sr">to </span> : null}
          {b}
        </b>
      ) : null}
    </span>
  );
}

/** Text that "compiles" from code glyphs into the real words when `on`. */
export function Cmp({ text, on, rm = false, ms = 700, className, style }: { text: string; on: boolean; rm?: boolean; ms?: number; className?: string; style?: CSSProperties }) {
  const g = useCompile(text, on, rm, ms);
  return (
    <span className={`sh-cmp${on ? " is-on" : ""}${className ? " " + className : ""}`} style={style}>
      <span className={g === null ? "sh-cmp-f" : "sh-cmp-f is-h"}>{text}</span>
      {g === null ? null : (
        <span className="sh-cmp-g" aria-hidden="true">
          {g}
        </span>
      )}
    </span>
  );
}

/** Number that counts up when `on`. */
export function Count({ to, on, rm = false, ms = 1400, className, style }: { to: string; on: boolean; rm?: boolean; ms?: number; className?: string; style?: CSSProperties }) {
  const v = useCount(to, on, rm, ms);
  return (
    <span className={`sh-count sh-num${className ? " " + className : ""}`} style={style} aria-label={String(to || "")}>
      <span aria-hidden="true">{v}</span>
    </span>
  );
}
