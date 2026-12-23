"use client";

// Runs during HTML parsing only (see next/dist/docs: preventing-flash-before-hydration).
export function InlineScript({ html }: { html: string }) {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
