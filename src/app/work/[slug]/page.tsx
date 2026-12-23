import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Case } from "@/components/portfolio/pages/Case";
import { Cta } from "@/components/portfolio/shared/Cta";
import { projects } from "@/components/portfolio/data/content";
import { pageMeta } from "@/components/portfolio/meta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return pageMeta(`/work/${slug}`);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  if (!projects.some((x) => x.slug === slug)) notFound();
  return (
    <>
      <Case slug={slug} />
      <Cta />
    </>
  );
}
