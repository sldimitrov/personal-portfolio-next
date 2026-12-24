import type { ComponentType, LazyExoticComponent } from "react";

/** The shape every tool follows. */
export interface Tool {
  /** URL segment: the tool lives at /tools/<slug> */
  slug: string;
  name: string;
  description: string;
  /** Lazy, so a visitor only downloads the tool they open */
  Component: LazyExoticComponent<ComponentType>;
}
