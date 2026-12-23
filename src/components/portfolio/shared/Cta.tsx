"use client";

// Closing section: a topic and a name, carried over to the contact page.

import { useId, useRef, type CSSProperties, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Btn, Chip, Eb, Hd, Pick } from "../kit/ui";
import { rise, useInView } from "../kit/motion";
import { site } from "../data/content";
import { saveBrief, TOPICS, useBrief } from "./brief";
import "./Cta.css";

const Value = ({ v }: { v: string }) =>
  v ? (
    <b className="shct-v" key={v}>
      &quot;{v}&quot;
    </b>
  ) : (
    <em className="shct-u">
      null <span>{"// not set yet"}</span>
    </em>
  );

export function Cta() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  const router = useRouter();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { topic, name } = useBrief();
  const typed = name.trim();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const go = (window as unknown as { __shGo?: (url: string) => void }).__shGo;
    if (go) go("/contact");
    else router.push("/contact");
  };

  return (
    <section ref={root} className="sh sh-sec sh-well shct">
      <div className="sh-grid" aria-hidden="true" style={{ "--gx": "78%", "--gy": "30%" } as CSSProperties} />
      <div className="sh-wrap sh-pad">
        <div className="sh-headblock shct-head">
          <Eb text="Contact" on={on} />
          <Hd text="Hiring a *full-stack engineer?*" on={on} delay={60} size="clamp(44px,5.4vw,84px)" lh={0.98} />
          <p className="sh-lead" style={rise(on, 200)}>
            If my experience fits a role on your team, I would like to hear about it. Start here and finish the message on the contact page.
          </p>
        </div>
        <form className="shct-form" action="/contact" method="get" aria-label="Start a message" onSubmit={submit}>
          <div className="shct-steps">
            <div className="shct-step" role="group" aria-labelledby={`shct-k-${id}`} style={rise(on, 260)}>
              <p className="shct-lab" id={`shct-k-${id}`}>
                <span className="sh-mono" aria-hidden="true">
                  01
                </span>
                What is it about?
              </p>
              <div className="shct-picks">
                {TOPICS.map((k) => (
                  <Pick key={k} label={k} on={topic === k} onClick={() => saveBrief({ topic: topic === k ? "" : k })} cur={topic === k ? "clear pick" : "pick topic"} />
                ))}
              </div>
            </div>
            <div className="shct-step" style={rise(on, 330)}>
              <label className="shct-lab" htmlFor={`shct-n-${id}`}>
                <span className="sh-mono" aria-hidden="true">
                  02
                </span>
                Your name or company
              </label>
              <input
                className="shct-in"
                id={`shct-n-${id}`}
                type="text"
                autoComplete="name"
                maxLength={60}
                placeholder="Your name"
                value={name}
                onChange={(e) => saveBrief({ name: e.target.value })}
                data-cur="type name"
              />
            </div>
          </div>
          <div className="shct-out sh-plate" style={rise(on, 340)}>
            <div className="shct-bar">
              <span className="sh-lbl">message.ts</span>
              <Chip t="draft, not sent" tone="mut" />
            </div>
            <div className="shct-code sh-mono" aria-hidden="true">
              <span className="shct-l">
                <i>export const</i> message = {"{"}
              </span>
              <span className="shct-l is-in">
                topic: <Value v={topic} />,
              </span>
              <span className="shct-l is-in">
                from: <Value v={typed} />,
              </span>
              <span className="shct-l">
                {"}"}
                <i className="sh-caret" aria-hidden="true" />
              </span>
            </div>
            <div className="shct-act">
              <Btn label="Continue to contact" type="submit" cur="to contact" />
              <p className="shct-mail">
                or find me on{" "}
                <a href={site.linkedin} target="_blank" rel="noopener" data-cur="open profile">
                  LinkedIn
                </a>
              </p>
            </div>
            <p className="shct-note">Nothing is sent from this page. What you enter stays in this browser tab.</p>
          </div>
        </form>
      </div>
    </section>
  );
}
