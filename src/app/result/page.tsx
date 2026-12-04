import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultView } from "@/components/result/ResultView";

export const metadata: Metadata = {
  title: "Scan Result",
  description:
    "View your plant identification, health status, confidence level, simple treatments, and printable report.",
};

export default function ResultPage() {
  return (
    <Suspense
      fallback={
        <div className="h-48 animate-pulse rounded-3xl border-2 border-[#b8d2b7] bg-white" />
      }
    >
      <ResultView />
    </Suspense>
  );
}
