import type { Metadata } from "next";
import { Cta } from "@/components/portfolio/shared/Cta";
import { PageHero } from "@/components/portfolio/shared/PageHero";
import { WorkIndex } from "@/components/portfolio/pages/WorkIndex";
import { pageMeta } from "@/components/portfolio/meta";

export const metadata: Metadata = pageMeta("/work");

export default function Page() {
  return (
    <>
      <PageHero page="work" />
      <WorkIndex />
      <Cta />
    </>
  );
}
