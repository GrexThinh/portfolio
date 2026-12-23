"use client";

import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { projectHref, projects } from "../data/content";
import { rise, useInView, useReducedMotion } from "../kit/motion";
import { Btn, Chip, Cmp, D, Eb, Hd, More } from "../kit/ui";
import { Cover } from "../shared/Cover";
import { DECK_STEP, DECK_TOP, runWorkDeck } from "./WorkDeck";
import "./Work.css";

const SHOWN = projects.filter((p) => p.kind !== "Personal");
const pad = (n: number) => String(n).padStart(2, "0");

export function Work() {
  const root = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLUListElement>(null);
  const on = useInView(root, 0.1);
  const rm = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [seen, setSeen] = useState<Record<number, boolean>>({});
  const [deck, setDeck] = useState(false);
  const [minH, setMinH] = useState(640);

  // a card compiles its name and plays its diff once it is well inside the viewport
  useEffect(() => {
    const list = deckRef.current;
    if (!list || rm) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting);
        if (!hit.length) return;
        hit.forEach((e) => io.unobserve(e.target));
        setSeen((prev) => ({ ...prev, ...Object.fromEntries(hit.map((e) => [Number((e.target as HTMLElement).dataset.i), true])) }));
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    Array.from(list.children).forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [rm]);

  // the deck runs only when not on phone, motion is allowed and a card fits under the stack
  useEffect(() => {
    const list = deckRef.current;
    if (!list) return;
    const phone = window.matchMedia("(max-width: 809.98px)");
    const tablet = window.matchMedia("(max-width: 1099.98px)");
    const check = () => {
      const room = window.innerHeight - DECK_TOP - (SHOWN.length - 1) * DECK_STEP;
      setMinH(phone.matches ? 0 : Math.round(Math.max(440, Math.min(tablet.matches ? 760 : 640, room - 36))));
      const first = list.firstElementChild as HTMLElement | null;
      setDeck(!rm && !phone.matches && !!first && first.offsetHeight <= room - 12);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(list);
    window.addEventListener("resize", check);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [rm]);

  useEffect(() => {
    if (!deck || !deckRef.current) return;
    return runWorkDeck(deckRef.current);
  }, [deck]);

  // keyboard focus on a stacked card scrolls to the point where it is on top
  const onFocus = (e: FocusEvent<HTMLUListElement>) => {
    const list = deckRef.current;
    if (!deck || !list || !e.target.matches(":focus-visible")) return;
    const li = e.target.closest<HTMLElement>("li[data-i]");
    if (!li) return;
    const i = Number(li.dataset.i);
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    let offset = 0;
    for (let n = 0; n < i; n++) offset += (list.children[n] as HTMLElement).offsetHeight + gap;
    const y = Math.max(0, Math.round(list.getBoundingClientRect().top + window.scrollY + offset - DECK_TOP - i * DECK_STEP));
    if (Math.abs(window.scrollY - y) < 6) return;
    const lenis = (window as unknown as { lenis?: { scrollTo: (to: number, o?: { immediate?: boolean; force?: boolean }) => void } }).lenis;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  };

  return (
    <section ref={root} className={`sh sh-sec shwk${deck ? " is-deck" : ""}`} aria-labelledby={`shwk-h-${id}`}>
      <div className="sh-wrap sh-pad">
        <div className="shwk-top">
          <div className="sh-headblock" id={`shwk-h-${id}`}>
            <Eb text="Selected work" on={on} />
            <Hd text="Systems that run *real operations.*" on={on} delay={60} />
            <p className="sh-lead" style={rise(on, 200)}>
              Enterprise platforms for ERP, laboratories, seaports and HR, plus websites for freelance clients. Open one to see what I built and with which tools.
            </p>
          </div>
          <div className="shwk-topmore" style={rise(on, 260)}>
            <More href="/work" label="All projects" n={pad(projects.length)} cur="open work" />
          </div>
        </div>
        <ul
          ref={deckRef}
          className="shwk-deck"
          aria-label="Selected projects"
          onFocus={onFocus}
          style={{ ["--top" as string]: `${DECK_TOP}px`, ["--step" as string]: `${DECK_STEP}px`, ["--mh" as string]: `${minH}px` }}
        >
          {SHOWN.map((p, i) => {
            const play = on && (rm || !!seen[i]);
            return (
              <li data-i={i} className="shwk-li" style={{ ["--i" as string]: i }} key={p.slug}>
                <article className="shwk-card sh-plate" style={rise(on, Math.min(i, 2) * 90, 24)}>
                  <div className="shwk-body">
                    <p className="shwk-meta sh-lbl">
                      <span className="shwk-idx">
                        <b>{pad(i + 1)}</b> of {pad(SHOWN.length)}
                      </span>
                      <span className="shwk-who">{p.client}</span>
                    </p>
                    <div className="shwk-main">
                      <h3 className="shwk-name" style={D}>
                        <a href={projectHref(p)} data-cur="open project">
                          <Cmp text={p.name} on={play} rm={rm} />
                        </a>
                      </h3>
                      <p className="shwk-line">{p.line}</p>
                      <p className="shwk-role sh-lbl">{[p.role, p.period === p.kind ? "" : p.period, p.team && `team of ${p.team}`].filter(Boolean).join(" · ")}</p>
                    </div>
                    <div className="shwk-foot">
                      <p className="shwk-stack">
                        {p.stack.slice(0, 5).map((t) => (
                          <Chip t={t} key={t} />
                        ))}
                      </p>
                      <Btn href={projectHref(p)} label="View project" kind="ghost" icon="arrow" cur="open project" ariaLabel={`View project: ${p.name}`} className="shwk-btn" />
                    </div>
                  </div>
                  <a className="shwk-media" href={projectHref(p)} tabIndex={-1} aria-hidden="true" data-cur="open project">
                    <span className="sh-pic shwk-pic" style={{ borderRadius: 9 }}>
                      <Cover project={p} eager={i === 0} />
                      {p.kind ? (
                        <span className="shwk-kind">
                          <Chip t={p.kind} tone="fill" />
                        </span>
                      ) : null}
                    </span>
                  </a>
                  <i className="shwk-dim" aria-hidden="true" />
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
