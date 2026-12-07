/// <reference types="vitest/config" />
// Vite and Vitest configuration. `base` is relative so the production build
// works from any path (GitHub Pages project sites, GitLab Pages, a CDN).
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: { outDir: "dist", sourcemap: true },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/main.ts"],
      reporter: ["text", "text-summary", "lcovonly", "cobertura"],
      reportsDirectory: "coverage",
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
