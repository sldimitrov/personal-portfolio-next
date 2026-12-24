import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as buildMetadata } from "@/lib/metadata";
import { TOOLS, getTool } from "@/tools/registry";
import ToolShell from "@/tools/ToolShell";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);

  if (!tool) {
    return { title: "Tool not found" };
  }

  return buildMetadata({
    title: tool.name,
    description: tool.description,
    slug: `tools/${tool.slug}`,
    keywords: [tool.name],
  });
}

export default async function ToolPage({ params }: { params: Params }) {
  const { slug } = await params;
  const tool = getTool(slug);

  if (!tool) {
    notFound();
  }

  return <ToolShell tool={tool} />;
}
