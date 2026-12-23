import type { Metadata } from "next";
import { ContactForm } from "@/components/portfolio/pages/ContactForm";
import { pageMeta } from "@/components/portfolio/meta";

export const metadata: Metadata = pageMeta("/contact");

export default function Page() {
  return <ContactForm />;
}
