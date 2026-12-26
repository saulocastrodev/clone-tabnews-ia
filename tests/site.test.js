import { describe, expect, inject, it } from "vitest";

const base = inject("baseUrl");

describe("site em produção", () => {
  it("a home retorna 200 e mostra 'Em Construção'", async () => {
    const resposta = await fetch(`${base}/`);
    const html = await resposta.text();

    expect(resposta.status).toBe(200);
    // Procura no selo visível da página, não no <title> (que também tem o texto)
    expect(html).toMatch(/<span class="selo">[^<]*Em Construção<\/span>/);
  });

  it("um endereço que não existe retorna 404", async () => {
    const resposta = await fetch(`${base}/pagina-que-nao-existe-${Date.now()}`);

    expect(resposta.status).toBe(404);
  });
});
