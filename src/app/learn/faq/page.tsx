import type { Metadata } from "next";
import { FaqClient } from "@/components/learn/FaqClient";
import { listFaqs } from "@/server/awareness/service";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | SAJAG (সজাগ)",
};

export default function FaqPage() {
  const faqs = listFaqs();
  return <FaqClient faqs={faqs} />;
}
