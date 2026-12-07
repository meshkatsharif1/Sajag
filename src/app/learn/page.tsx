import type { Metadata } from "next";
import { LearnDirectoryClient } from "@/components/learn/LearnDirectoryClient";
import { listPublishedAwareness } from "@/server/awareness/service";
import { listPublicScamAlerts } from "@/server/intelligence/service";

export const metadata: Metadata = {
  title: "Awareness & Education Centre | SAJAG (সজাগ)",
  description:
    "Learn to recognise common online scams in Bangladesh, spot warning signs, and protect your money and personal information.",
};

export default function LearnPage() {
  const articles = listPublishedAwareness();
  const alerts = listPublicScamAlerts();
  return <LearnDirectoryClient articles={articles} alerts={alerts} />;
}
