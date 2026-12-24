import { defineConfig } from "vitest/config";

// Only plain functions are tested, so the default Node environment is enough.
export default defineConfig({
  // Stops Vite from loading the Tailwind PostCSS config, which tests don't need
  css: { postcss: {} },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
