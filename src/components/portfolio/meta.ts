// <title> and description of every page.

import type { Metadata } from "next";
import { projects, site } from "./data/content";

const meta: Record<string, { title: string; description: string }> = {
  "/": {
    title: `${site.name} | ${site.descriptor}`,
    description: `${site.name} (${site.nick}) is a full-stack software engineer in Ho Chi Minh City with over four years of experience in .NET, Angular, React and Azure.`,
  },
  "/work": { title: `Work | ${site.name}`, description: "Enterprise, freelance and personal projects: CRM and ERP, laboratory systems, port operations, websites and more." },
  "/about": { title: `About | ${site.name}`, description: "Who I am, where I have worked and how I build software." },
  "/stack": { title: `Tech stack | ${site.name}`, description: "The languages, frameworks, databases and cloud services I use, and the projects I used them in." },
  "/resume": { title: `Resume | ${site.name}`, description: "Experience, skills, certifications and education. Ready to print or save as PDF." },
  "/contact": { title: `Contact | ${site.name}`, description: "Get in touch about a role, a freelance project or a collaboration." },
  ...Object.fromEntries(projects.map((p) => [`/work/${p.slug}`, { title: `${p.name} | ${site.name}`, description: p.line }])),
};

export function pageMeta(path: string): Metadata {
  const m = meta[path];
  return m ? { title: { absolute: m.title }, description: m.description } : {};
}
