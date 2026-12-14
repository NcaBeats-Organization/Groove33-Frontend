import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "html"],
      reportsDirectory: "./coverage",
      exclude: [
        "**/*.d.ts",
        "**/*.test.*",
        "tests/**",
        "**/*.config.*",
        "**/.next/**",
        "**/node_modules/**",
      ],
    },
  },
});
