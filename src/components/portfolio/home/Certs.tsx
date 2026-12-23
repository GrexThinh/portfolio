"use client";

import { useRef } from "react";
import { certifications } from "../data/content";
import { rise, useInView } from "../kit/motion";
import { Arrow, Chip, D, Eb, Hd } from "../kit/ui";
import "./Certs.css";

export function Certs() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  return (
    <section ref={root} id="certifications" className="sh sh-sec sh-tint crt">
      <div className="sh-wrap sh-pad">
        <div className="sh-headblock">
          <Eb text="Certifications" on={on} />
          <Hd text="Certified on *Azure.*" on={on} delay={60} />
          <p className="sh-lead" style={rise(on, 200)}>
            Four Microsoft certifications in cloud development and AI. Each card opens the credential on Microsoft Learn.
          </p>
        </div>
        <ul className="crt-grid">
          {certifications.map((c, i) => (
            <li key={c.name} style={rise(on, 240 + i * 80, 20)}>
              <a className="crt-card sh-plate is-well" href={c.href} target="_blank" rel="noopener" data-cur="verify">
                <Chip t={c.level} tone={c.level === "Associate" ? "acc" : undefined} />
                <h3 style={D}>{c.name}</h3>
                <p>{c.line}</p>
                <span className="crt-go sh-mono">
                  Verify credential
                  <Arrow s={14} w="2" />
                </span>
                <span className="sh-sr"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
