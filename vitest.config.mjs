import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    // O build do Next.js e a subida do servidor demoram mais que o padrão
    hookTimeout: 300_000,
    testTimeout: 60_000,
  },
});
