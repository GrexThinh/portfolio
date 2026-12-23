# Portfolio

The portfolio of Nguyen Van Thinh (Grex), full-stack software engineer.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # lint + typecheck + production build
```

## Update the content

Everything on the site comes from `src/components/portfolio/data/content.ts`: profile, projects, stack, experience, education and certifications. The story and the way-of-working texts are in `pages/AboutPage.tsx`.

- **Project picture:** put a screenshot in `public/images/` and set `img`. Leave it empty to draw a module map from `flow`.
- **Stack counts:** a tool's project count is the number of projects whose `stack` lists its exact name.
- **Contact form:** sent by email through [Resend](https://resend.com). Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (see `.env.example`) in `.env.local` and in the Vercel project settings.
- **Email address on the site:** hidden unless you set `NEXT_PUBLIC_CONTACT_EMAIL`.
- **Colors:** `--sh-blue` (main) and `--sh-cyan` (secondary) in `src/components/portfolio/styles/base.css`. The hero picture's code effect has its own copy in `home/HeroSource.ts`.

## Deploy

Vercel deploys every push to `main`. `vercel.json` sets the framework to Next.js.

## Stack

Next.js 16 (App Router, static pages), React 19, TypeScript strict, Tailwind CSS 4, Lenis for smooth scrolling.

## Layout

- `src/app/`: the routes: home, work and its project pages, about, stack, resume, contact
- `src/components/portfolio/`
  - `chrome/`: header, footer, cursor, loader, page transition, smooth scroll
  - `home/`: the homepage sections
  - `pages/`: the other pages
  - `shared/`: page hero, project cover, closing section
  - `kit/`: motion hooks and UI pieces
  - `styles/`: design tokens and shared page CSS

The design started from a Framer template.
