import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "@/components/portfolio/styles/base.css";
import "@/components/portfolio/styles/pages.css";
import { Cursor } from "@/components/portfolio/chrome/Cursor";
import { Footer } from "@/components/portfolio/chrome/Footer";
import { Header } from "@/components/portfolio/chrome/Header";
import { PageTransition } from "@/components/portfolio/chrome/PageTransition";
import { pageMeta } from "@/components/portfolio/meta";
import { SmoothScroll } from "@/components/portfolio/chrome/SmoothScroll";

// The source loads these three from Google Fonts: Bricolage Grotesque (opsz 12-96, wght 400-700),
// Geist 400/500/600 and JetBrains Mono 400/500/700. next/font always appends an Arial-metric fallback to its variables (Turbopack ignores adjustFontFallback), so
// styles/base.css names the families directly in --sh-font-d / -b / -m, the way the source stack did; --nf-* stay unused.
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--nf-d", display: "swap", adjustFontFallback: false });
const body = Geist({ subsets: ["latin"], variable: "--nf-b", display: "swap", adjustFontFallback: false });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--nf-m", display: "swap", adjustFontFallback: false });

export const metadata: Metadata = pageMeta("/");

export const viewport: Viewport = { themeColor: "#0b0c0e" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SmoothScroll />
        <Cursor />
        <PageTransition />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
