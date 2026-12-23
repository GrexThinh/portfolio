import type { Metadata } from "next";
import { Cta } from "@/components/portfolio/shared/Cta";
import { PageHero } from "@/components/portfolio/shared/PageHero";
import { StackPage } from "@/components/portfolio/pages/StackPage";
import { pageMeta } from "@/components/portfolio/meta";

export const metadata: Metadata = pageMeta("/stack");

export default function Page() {
  return (
    <>
      <PageHero page="stack" />
      <StackPage />
      <Cta />
    </>
  );
}
