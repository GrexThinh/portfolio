"use client";

// ShHeader: fixed bar + the phone / tablet full-screen menu.

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { site, socials } from "../data/content";
import { Arrow, Btn, D, M } from "../kit/ui";
import { getLenis } from "./env";
import "./Header.css";

// The header sets the display face without the headings' letter-spacing (its CSS sets its own).
const LOGO: CSSProperties = { fontFamily: "var(--sh-fd)", fontWeight: 600, fontStyle: "normal" };

const NAV = [
  { l: "Work", h: "/work" },
  { l: "About", h: "/about" },
  { l: "Stack", h: "/stack" },
  { l: "Resume", h: "/resume" },
  { l: "Contact", h: "/contact" },
];

export function Header() {
  const path = (usePathname() || "/").replace(/\/+$/, "") || "/";
  const [moved, setMoved] = useState(false);
  // The menu remembers the page it was opened on, so any navigation closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const sheet = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const sheetId = `shhd-sheet-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const close = () => setOpenOn(null);
  const current = (h: string) => (path === h || (h !== "/" && path.startsWith(h + "/")) ? ("page" as const) : undefined);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setMoved(window.scrollY > 40);
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(read);
    };
    raf = requestAnimationFrame(read);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const y = window.scrollY;
    const rootOverflow = root.style.overflow;
    const bodyOverflow = document.body.style.overflow;
    const opener = burger.current;
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    root.classList.add("shhd-open");
    const lenis = getLenis();
    lenis?.stop();
    const items = () => Array.from(sheet.current?.querySelectorAll<HTMLElement>("a[href],button") ?? []).filter((e) => e.offsetParent !== null);
    const focus = window.setTimeout(() => (sheet.current?.querySelector<HTMLElement>(".shhd-x") ?? items()[0])?.focus(), 40);
    const keydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenOn(null);
        return;
      }
      if (e.key !== "Tab") return;
      const list = items();
      if (!list.length) return;
      const active = document.activeElement;
      const inside = !!sheet.current?.contains(active);
      if (e.shiftKey && (active === list[0] || !inside)) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && (active === list[list.length - 1] || !inside)) {
        e.preventDefault();
        list[0].focus();
      }
    };
    const focusIn = (e: FocusEvent) => {
      if (sheet.current && e.target instanceof Node && !sheet.current.contains(e.target)) items()[0]?.focus();
    };
    const resize = () => {
      if (window.innerWidth >= 1100) setOpenOn(null);
    };
    window.addEventListener("keydown", keydown, true);
    window.addEventListener("resize", resize);
    document.addEventListener("focusin", focusIn);
    return () => {
      window.clearTimeout(focus);
      root.style.overflow = rootOverflow;
      document.body.style.overflow = bodyOverflow;
      root.classList.remove("shhd-open");
      window.removeEventListener("keydown", keydown, true);
      window.removeEventListener("resize", resize);
      document.removeEventListener("focusin", focusIn);
      lenis?.start();
      window.scrollTo(0, y);
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  const skip = (e: MouseEvent) => {
    e.preventDefault();
    const h1 = document.querySelector("h1");
    h1?.setAttribute("tabindex", "-1");
    h1?.focus();
  };
  const logo = (onClick?: () => void) => (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- chrome/PageTransition intercepts plain links
    <a className="shhd-logo" href="/" style={LOGO} data-cur="go home" aria-label={`${site.name}, home`} onClick={onClick}>
      {site.name}
      <i aria-hidden="true" />
    </a>
  );
  const status = (
    <>
      <i aria-hidden="true" />
      {site.status}
    </>
  );

  return (
    <header data-shhd="bar" className={`sh sh-sec shhd${moved ? " is-moved" : ""}${open ? " is-open" : ""}`}>
      <a className="shhd-skip" href="#main" onClick={skip}>
        Skip to content
      </a>
      <div className="shhd-in">
        {logo()}
        <nav className="shhd-nav" aria-label="Main">
          <ul style={M}>
            {NAV.map((n, i) => (
              <li key={n.h}>
                <a href={n.h} aria-current={current(n.h)} data-cur="open">
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  {n.l}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="shhd-end">
          <span className="shhd-stat" style={M}>
            {status}
          </span>
          <Btn href="/contact" label="Get in touch" kind="quiet" className="shhd-cta" cur="say hello" />
          <button
            ref={burger}
            type="button"
            className="shhd-burger"
            aria-label={open ? "Close" : "Menu"}
            aria-expanded={open}
            aria-controls={sheetId}
            onClick={() => setOpenOn(open ? null : path)}
            data-cur="open menu"
          >
            <i />
            <i />
          </button>
        </div>
      </div>
      {open
        ? createPortal(
            <div ref={sheet} id={sheetId} data-shhd="sheet" data-lenis-prevent className="sh sh-sec sh-well shhd-sheet" role="dialog" aria-modal="true" aria-label="Menu">
              <div className="shhd-s-top">
                {logo(close)}
                <button type="button" className="shhd-burger shhd-x is-x" aria-label="Close" onClick={close} data-cur="close menu">
                  <i />
                  <i />
                </button>
              </div>
              <nav className="shhd-s-body" aria-label="Main">
                <ul className="shhd-big">
                  {[{ l: "Home", h: "/" }, ...NAV].map((n, i) => (
                    <li key={n.h} style={{ "--i": i } as CSSProperties}>
                      <a href={n.h} aria-current={current(n.h)} onClick={close}>
                        <span style={M} aria-hidden="true">
                          {String(i).padStart(2, "0")}
                        </span>
                        <b style={D}>{n.l}</b>
                        <Arrow s={16} />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="shhd-s-foot">
                <p className="shhd-stat" style={M}>
                  {status}
                </p>
                {site.email ? (
                  <a className="shhd-mail" style={M} href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                ) : null}
                <ul className="shhd-soc" style={M} aria-label="Elsewhere">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <Btn href="/contact" label="Get in touch" kind="solid" onClick={close} cur="say hello" />
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
