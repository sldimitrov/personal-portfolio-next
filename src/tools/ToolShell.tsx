import Link from "next/link";
import PageSection from "@/components/PageSection";
import ToolView from "./ToolView";
import type { Tool } from "./types";

/** The page frame shared by all tools. */
export default function ToolShell({ tool }: { tool: Tool }) {
  return (
    <PageSection eyebrow="Tool" title={tool.name}>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <Link href="/tools" className="btn btn-ghost w-fit !px-0">
            <span aria-hidden="true">←</span>
            <span>All tools</span>
          </Link>
          <p className="text-lg text-body">{tool.description}</p>
          <p className="chip chip-accent w-fit">
            Runs in your browser. Nothing is uploaded.
          </p>
        </div>

        <ToolView slug={tool.slug} />
      </div>
    </PageSection>
  );
}
