"use client";

import { useRef } from "react";
import { site } from "../data/content";
import { rise, useInView } from "../kit/motion";
import { Arrow, D, Eb, Hd } from "../kit/ui";
import "./AboutPage.css";

const BEATS = [
  {
    when: "2019 to 2023",
    title: "Computer Science at the University of Science.",
    text: "I studied at Vietnam National University Ho Chi Minh City and graduated with a GPA of 8.17 out of 10. My graduation project was an NFT marketplace in Next.js, Go and Solidity.",
  },
  {
    when: "2022 to 2023",
    title: "PwC Vietnam, from intern to full-stack developer.",
    text: "I joined while still studying. I worked mostly on the frontend with Angular and TypeScript, and learned how cross-functional teams deliver software with Scrum and Azure DevOps.",
  },
  {
    when: "2023 to 2026",
    title: "Peterson Solutions, owning applications end to end.",
    text: "I took applications from requirements to end users: laboratory management, port operations and internal tools. Most ran on React, .NET and Azure, several with Azure AI and Azure OpenAI built in.",
  },
  {
    when: "2026 to now",
    title: "Restaff, building ERP and CRM for the Nordics.",
    text: "I design, build and maintain business platforms for clients in Norway and Sweden with Angular, .NET and Azure, and I am bringing AI-powered tools and Playwright into the daily workflow.",
  },
];

const WAYS = [
  ["Start from the requirement", "I like to talk to the people who will use the software before I choose how to build it."],
  ["Own it end to end", "Design, backend, frontend, testing and delivery. I am comfortable in every layer and responsible for the whole."],
  ["Automate the workflow tests", "Playwright runs through entire user workflows, so a release does not depend on someone clicking through the app."],
  ["Use AI as a tool", "I use AI-powered tools for planning, implementation, testing and debugging, and build AI features with Azure."],
  ["Work as a team", "Agile, Scrum and Azure DevOps, in international teams of four to eighteen people."],
  ["Keep learning", "Four Azure certifications so far. Curiosity about science and technology is why I do this job."],
];

const pad = (n: number) => String(n).padStart(2, "0");

export function AboutPage() {
  const root = useRef<HTMLElement>(null);
  const on = useInView(root);
  return (
    <section ref={root} className="sh sh-sec shap">
      <div className="sh-wrap pg">
        <div className="shap-story">
          <div className="shap-main">
            <div className="sh-headblock">
              <Eb text="The story" on={on} />
              <Hd text="From campus to *production.*" on={on} delay={60} />
            </div>
            <ol className="shap-beats">
              {BEATS.map((b, i) => (
                <li className="shap-beat" style={rise(on, 160 + i * 90, 16)} key={b.when}>
                  <p className="shap-when sh-mono">
                    <span className="shap-n" aria-hidden="true">
                      {pad(i + 1)}
                    </span>
                    <span>{b.when}</span>
                  </p>
                  <div className="shap-bt">
                    <h3 style={D}>{b.title}</h3>
                    <p>{b.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="shap-side" style={rise(on, 240, 22)}>
            <figure className="pg-pic sh-plate">
              <span className="sh-pic" style={{ aspectRatio: "4/5", borderRadius: 9 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={site.picture} alt={site.pictureAlt} width={400} height={400} loading="lazy" decoding="async" draggable={false} style={{ objectPosition: "46% 50%" }} />
              </span>
              <figcaption className="sh-lbl">{`${site.name} · ${site.city}`}</figcaption>
            </figure>
          </div>
        </div>

        <div className="shap-rules" aria-labelledby="shap-r">
          <div className="shap-rhead">
            <div className="sh-headblock" id="shap-r">
              <Eb text="Way of working" on={on} />
              <Hd text="How I *work.*" on={on} delay={60} />
            </div>
          </div>
          <ol className="shap-rlist">
            {WAYS.map(([title, text], i) => (
              <li className="shap-rule" style={rise(on, 200 + i * 60, 14)} key={title}>
                <span className="shap-rn sh-mono" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <h3 style={D}>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- chrome/PageTransition intercepts plain links */}
        <a className="shap-now sh-plate" href="/work" data-cur="open work" style={rise(on, 260, 20)}>
          <span className="shap-nl sh-mono">
            <span className="shap-nll">
              <i className="sh-dot" aria-hidden="true" />
              Now
            </span>
          </span>
          <span className="shap-nt" style={D}>
            Building a CRM and ERP platform with Angular, .NET and Azure.
          </span>
          <span className="shap-nb">
            <span className="shap-nbl sh-mono">See the projects</span>
            <b className="shap-na" aria-hidden="true">
              <Arrow s={16} w="2" />
            </b>
          </span>
        </a>
      </div>
    </section>
  );
}
