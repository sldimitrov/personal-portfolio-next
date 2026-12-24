import { imageTool } from "./image";
import type { Tool } from "./types";

// To add a tool: create its folder, then list it here.
export const TOOLS: Tool[] = [imageTool];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}
