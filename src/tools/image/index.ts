import { lazy } from "react";
import type { Tool } from "../types";

export const imageTool: Tool = {
  slug: "image",
  name: "Image compressor & resizer",
  description:
    "Make a JPEG, PNG or WebP image smaller in file size, dimensions or both.",
  Component: lazy(() => import("./ImageTool")),
};
