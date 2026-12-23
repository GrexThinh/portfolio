import type { Metadata } from "next";
import { Cta } from "@/components/portfolio/shared/Cta";
import { Resume } from "@/components/portfolio/pages/Resume";
import { pageMeta } from "@/components/portfolio/meta";

export const metadata: Metadata = pageMeta("/resume");

export default function Page() {
  return (
    <>
      <Resume />
      <Cta />
    </>
  );
}
