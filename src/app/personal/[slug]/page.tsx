import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PERSONAL_LINES, getLine } from "@/lib/coverage-data";
import { BRAND } from "@/lib/brand";
import CoverageDetail from "@/components/CoverageDetail";

export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONAL_LINES.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const line = getLine("personal", slug);
  if (!line) return {};
  return {
    title: `${line.name} — Explore Coverage Options`,
    description: line.summary,
    alternates: { canonical: `/personal/${line.slug}` },
    openGraph: {
      title: `${line.name} | ${BRAND.name}`,
      description: line.summary,
      url: `/personal/${line.slug}`,
    },
  };
}

export default async function PersonalLinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const line = getLine("personal", slug);
  if (!line) notFound();
  return <CoverageDetail line={line} />;
}
