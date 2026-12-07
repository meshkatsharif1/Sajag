import type { Metadata } from "next";
import { HowItWorksClient } from "@/components/public/HowItWorksClient";

export const metadata: Metadata = {
  title: "How SAJAG Works — সজাগ",
  description:
    "Learn how SAJAG evaluates suspicious messages and links, explains risk signals, and states automated detection limitations.",
};

export default function HowItWorksPage() {
  return <HowItWorksClient />;
}
