import type { Metadata } from "next";
import { GlossaryClient } from "@/components/learn/GlossaryClient";
import { searchGlossary } from "@/server/awareness/service";

export const metadata: Metadata = {
  title: "Digital Safety Glossary | SAJAG (সজাগ)",
};

export default function GlossaryPage() {
  const entries = searchGlossary();
  return <GlossaryClient entries={entries} />;
}
