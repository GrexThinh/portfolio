"use client";

// Sends the message by email through /api/contact.

import { useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Btn, Chip, D, Eb, Hd, Pick } from "../kit/ui";
import { rise, useInView } from "../kit/motion";
import { site, socials } from "../data/content";
import { saveBrief, TOPICS, useBrief } from "../shared/brief";
import { CONTACT_LIMITS as MAX } from "../shared/contact";
import "./ContactForm.css";

export function ContactForm() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { topic, name } = useBrief();
  const [msg, setMsg] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"draft" | "sending" | "sent" | "failed">("draft");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const website = new FormData(e.currentTarget).get("website");
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, name, email, message: msg, website }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error || "The message could not be sent.");
        setState("failed");
        return;
      }
      setMsg("");
      setState("sent");
    } catch {
      setError("The message could not be sent. Check your connection.");
      setState("failed");
    }
  };

  return (
    <section ref={root} data-shfm="contact" className="sh sh-sec shfm">
      <div className="sh-grid" aria-hidden="true" style={{ "--gx": "12%", "--gy": "12%" } as CSSProperties} />
      <div className="sh-wrap pg pg-first shfm-grid">
        <div className="shfm-copy">
          <Eb text="Contact" on={on} />
          <Hd tag="h1" text="Let's *talk.*" on={on} size="clamp(44px,5.4vw,84px)" lh={0.98} delay={70} className="pg-h1" />
          <p className="sh-lead pg-lead" style={rise(on, 220)}>
            Tell me about the role and your team. A few lines are enough to start, and I will reply by email.
          </p>
          <address className="shfm-ways" style={rise(on, 320)}>
            {site.email ? (
              <a href={`mailto:${site.email}`} data-cur="write mail">
                <span className="sh-lbl">Email</span>
                <b style={D}>{site.email}</b>
              </a>
            ) : null}
            {socials.map((s) => (
              <a href={s.href} target="_blank" rel="noopener me" data-cur="open profile" key={s.label}>
                <span className="sh-lbl">{s.label}</span>
                <b style={D}>{s.handle}</b>
              </a>
            ))}
            <div>
              <span className="sh-lbl">Based in</span>
              <b style={D}>{site.city}</b>
            </div>
          </address>
        </div>
        <form className="pg-form sh-plate shfm-form" onSubmit={submit} style={rise(on, 180, 26)} aria-label="Write a message">
          <div className="shfm-bar">
            <span className="sh-lbl">message.md</span>
            <Chip t={state} tone="mut" />
          </div>
          <fieldset className="pg-chips">
            <legend>What is it about?</legend>
            <div>
              {TOPICS.map((o) => (
                <Pick key={o} label={o} on={topic === o} onClick={() => saveBrief({ topic: topic === o ? "" : o })} />
              ))}
            </div>
          </fieldset>
          <label className="pg-f" htmlFor={`${id}-name`}>
            <span className="pg-f-l">
              Your name<i aria-hidden="true"> *</i>
            </span>
            <input id={`${id}-name`} name="name" type="text" value={name} onChange={(e) => saveBrief({ name: e.target.value })} maxLength={MAX.name} placeholder="Your name" required autoComplete="name" data-cur="type" />
          </label>
          <label className="pg-f" htmlFor={`${id}-email`}>
            <span className="pg-f-l">
              Your email<i aria-hidden="true"> *</i>
            </span>
            <input id={`${id}-email`} name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={MAX.email} placeholder="you@company.com" required autoComplete="email" data-cur="type" />
          </label>
          <label className="pg-f" htmlFor={`${id}-msg`}>
            <span className="pg-f-l">
              Your message<i aria-hidden="true"> *</i>
            </span>
            <textarea id={`${id}-msg`} name="message" rows={6} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={MAX.message} placeholder="The role, the team and the stack." required data-cur="type" />
          </label>
          <input className="shfm-trap" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="pg-form-foot">
            <Btn label={state === "sending" ? "Sending" : "Send message"} type="submit" cur="send" disabled={state === "sending"} />
            <p role="status">
              {state === "sent" ? (
                "Message sent. Thank you, I will reply by email."
              ) : state === "failed" ? (
                <>
                  {error} You can also{" "}
                  <a href={site.linkedin} target="_blank" rel="noopener">
                    write to me on LinkedIn
                  </a>
                  .
                </>
              ) : (
                "Your details are used only to reply to you."
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
