import path from "node:path";
import { defineConfig } from "vitest/config";

// Node-based Vitest config for tests under task/.
// No browser, no Playwright.
export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["task/**/*.test.ts"],
    exclude: ["**/node_modules/**"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
