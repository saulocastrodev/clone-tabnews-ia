import pg from "pg";
import { configuracaoDoBanco } from "../lib/banco";
import { afterAll, beforeAll, describe, expect, inject, it } from "vitest";

const base = inject("baseUrl");
const databaseUrl = inject("databaseUrl");

// Cliente próprio do teste, para conferir os valores direto no banco
const cliente = new pg.Client(
  configuracaoDoBanco({ DATABASE_URL: databaseUrl }),
);

beforeAll(async () => {
  await cliente.connect();
});

afterAll(async () => {
  await cliente.end();
});

describe("GET /api/v1/status", () => {
  it("retorna 200 com data/hora e dados reais do banco", async () => {
    const antes = Date.now();
    const resposta = await fetch(`${base}/api/v1/status`);
    const depois = Date.now();

    expect(resposta.status).toBe(200);
    expect(resposta.headers.get("content-type")).toMatch(/application\/json/);

    const corpo = await resposta.json();

    // Data e hora da requisição, em ISO 8601
    const atualizadoEm = new Date(corpo.updated_at).getTime();
    expect(Number.isNaN(atualizadoEm)).toBe(false);
    expect(atualizadoEm).toBeGreaterThanOrEqual(antes - 1000);
    expect(atualizadoEm).toBeLessThanOrEqual(depois + 1000);

    // Valores conferidos no banco de verdade
    const {
      rows: [real],
    } = await cliente.query(`
      SELECT
        current_setting('server_version') AS versao,
        current_setting('max_connections')::int AS max_conexoes
    `);
    const banco = corpo.dependencies.database;

    expect(banco.version).toBe(real.versao);
    expect(banco.max_connections).toBe(real.max_conexoes);

    // A própria conexão da requisição e a do teste contam como abertas
    expect(banco.opened_connections).toBeGreaterThanOrEqual(2);
    expect(banco.opened_connections).toBeLessThanOrEqual(banco.max_connections);
  });
});

describe("GET /api/v1/status (sem expect de propósito)", () => {
  it("consulta o status sem validar nada", async () => {
    await fetch(`${base}/api/v1/status`);
  });
});
