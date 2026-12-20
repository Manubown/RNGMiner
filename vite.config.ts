import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    // Wall-clock tests run as their own project, after the rules tests (see the `test` script).
    projects: [
      {
        extends: true,
        test: { name: "rules", include: ["src/**/*.test.ts"], exclude: ["src/**/*.timing.test.ts"] },
      },
      {
        extends: true,
        test: { name: "timing", include: ["src/**/*.timing.test.ts"], fileParallelism: false },
      },
    ],
  },
});
