import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    // Build e servidor de produção sobem uma vez só, antes de todos os testes
    globalSetup: ["tests/global-setup.js"],
    // O build do Next.js e a subida do servidor demoram mais que o padrão
    hookTimeout: 300_000,
    testTimeout: 60_000,
    // Teste sem nenhum expect executado falha, em vez de passar em silêncio
    expect: {
      requireAssertions: true,
    },
  },
});
