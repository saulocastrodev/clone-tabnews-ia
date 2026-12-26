import { execSync, spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function portaLivre() {
  return new Promise((resolve, reject) => {
    const servidor = net.createServer();
    servidor.unref();
    servidor.on("error", reject);
    servidor.listen(0, () => {
      const { port } = servidor.address();
      servidor.close(() => resolve(port));
    });
  });
}

async function aguardarServidor(url, tentativas = 100) {
  for (let i = 0; i < tentativas; i++) {
    try {
      await fetch(url, { redirect: "manual" });
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error(`Servidor não respondeu em ${url}`);
}

let processo;
let base;

beforeAll(async () => {
  // 1. Build de produção
  execSync("npm run build", { cwd: raiz, stdio: "inherit" });

  // 2. Sobe o servidor de produção numa porta livre
  const porta = await portaLivre();
  base = `http://localhost:${porta}`;
  processo = spawn("npx", ["next", "start", "-p", String(porta)], {
    cwd: raiz,
    detached: true, // permite matar o grupo inteiro (npx -> next -> node)
    stdio: "ignore",
  });
  await aguardarServidor(base);
}, 300_000);

afterAll(() => {
  // 3. Desliga o servidor
  if (processo?.pid) {
    try {
      process.kill(-processo.pid, "SIGTERM");
    } catch {
      // grupo já encerrado
    }
  }
});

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
