import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import vitest from "eslint-plugin-vitest";

const MSG_MOCK =
  "Mocks não são permitidos nos testes (AGENTS.md): use o servidor e o banco reais.";

const eslintConfig = defineConfig([
  // Regras recomendadas do JavaScript (documentação do ESLint 9).
  js.configs.recommended,
  ...nextVitals,
  // Desativa as regras do ESLint que conflitam com o Prettier.
  prettier,
  // Regras recomendadas do Vitest, só nos arquivos de teste.
  {
    files: ["tests/**/*.test.js"],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      // AGENTS.md: testes não usam mocks. Rodam contra o servidor e o banco reais.
      "vitest/no-restricted-vi-methods": [
        "error",
        {
          mock: MSG_MOCK,
          doMock: MSG_MOCK,
          fn: MSG_MOCK,
          spyOn: MSG_MOCK,
          mocked: MSG_MOCK,
          stubGlobal: MSG_MOCK,
          stubEnv: MSG_MOCK,
        },
      ],
      "vitest/no-mocks-import": "error",
    },
  },
  // Sobrescreve os ignores padrão do eslint-config-next.
  globalIgnores([
    // Ignores padrão do eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
