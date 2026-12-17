import { getReport } from "@/lib/storage";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ReportView from "./ReportView";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  const savings = report ? Math.round(report.savingsMonthly) : 0;
  const title = `LLM cost report — save $${savings}/month`;
  const description = report
    ? `Current $${Math.round(report.currentMonthlyCost)}/mo → optimised $${Math.round(report.optimisedMonthlyCost)}/mo.`
    : "LLM cost optimisation report.";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [`/report/${id}/opengraph-image`],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/report/${id}/opengraph-image`],
    },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  return <ReportView report={report} />;
}
