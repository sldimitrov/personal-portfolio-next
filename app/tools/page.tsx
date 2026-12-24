import Link from "next/link";
import PageSection from "@/components/PageSection";
import Card from "@/components/Card";
import { generateMetadata } from "@/lib/metadata";
import { TOOLS } from "@/tools/registry";

export const metadata = generateMetadata({
  title: "Tools",
  description:
    "Small web tools that run entirely in your browser, so your files stay on your device.",
  slug: "tools",
  keywords: ["web tools", "online tools", "image compressor"],
});

export default function Tools() {
  return (
    <PageSection eyebrow="Utilities" title="Tools">
      <div className="flex flex-col gap-4">
        {TOOLS.map((tool) => (
          <Link key={tool.slug} href={`/tools/${tool.slug}`} className="group">
            <Card className="flex flex-col gap-2 hover:border-navy-500">
              <h2 className="font-medium text-fg transition-colors group-hover:text-navy-600">
                {tool.name}
              </h2>
              <p className="text-body">{tool.description}</p>
              <span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-navy-600 transition-all group-hover:translate-x-1">
                <span>Open tool</span>
                <span aria-hidden="true">→</span>
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </PageSection>
  );
}
