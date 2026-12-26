import { describe, expect, inject, it, vi } from "vitest";

const base = inject("baseUrl");

// Violação de propósito: variável não usada
const naoUsada = "sobra";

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

  // Violação de propósito: mock
  it("usa um mock", () => {
    const falso = vi.fn();
    falso();
    expect(falso).toHaveBeenCalled();
  });

  // Violação de propósito: expect que nunca executa
  it("tem um expect que nunca roda", () => {
    if (false) {
      expect(1).toBe(2);
    }
  });
});
