import type { Metadata } from "next";
import QaClient from "@/components/QaClient";

export const metadata: Metadata = {
  title: "Q&A",
  description:
    "Questions we think are worth answering about ohgo: what it is, how the control plane works, ask/fuzz/build, models, and why the LLM is not the authority.",
};

export default function Page() {
  return <QaClient />;
}
