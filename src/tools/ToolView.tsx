"use client";

import { Suspense } from "react";
import { getTool } from "./registry";

// A Client Component, because Next.js only code-splits lazy imports made on the
// client. It takes a slug since a component can't be passed down from the server.
export default function ToolView({ slug }: { slug: string }) {
  const tool = getTool(slug);
  if (!tool) return null;

  return (
    <Suspense fallback={<p className="text-muted">Loading tool…</p>}>
      <tool.Component />
    </Suspense>
  );
}
