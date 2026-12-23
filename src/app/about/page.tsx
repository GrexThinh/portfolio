import type { Metadata } from "next";
import { AboutPage } from "@/components/portfolio/pages/AboutPage";
import { Cta } from "@/components/portfolio/shared/Cta";
import { PageHero } from "@/components/portfolio/shared/PageHero";
import { pageMeta } from "@/components/portfolio/meta";

export const metadata: Metadata = pageMeta("/about");

export default function Page() {
  return (
    <>
      <PageHero page="about" />
      <AboutPage />
      <Cta />
    </>
  );
}
