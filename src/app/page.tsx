import type { Metadata } from "next";
import { About } from "@/components/portfolio/home/About";
import { Certs } from "@/components/portfolio/home/Certs";
import { Hero } from "@/components/portfolio/home/Hero";
import { Log } from "@/components/portfolio/home/Log";
import { Marks } from "@/components/portfolio/home/Marks";
import { Stack } from "@/components/portfolio/home/Stack";
import { Work } from "@/components/portfolio/home/Work";
import { Cta } from "@/components/portfolio/shared/Cta";
import { pageMeta } from "@/components/portfolio/meta";

export const metadata: Metadata = pageMeta("/");

export default function Page() {
  return (
    <>
      <Hero />
      <Marks />
      <Work />
      <About />
      <Stack />
      <Certs />
      <Log />
      <Cta />
    </>
  );
}
