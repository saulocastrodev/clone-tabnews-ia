import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

// Roda uma vez antes de todos os testes: build de produção, servidor de produção
// e a URL do banco. Quem chama devolve a função de teardown, que desliga o servidor.
export default async function setup({ provide }) {
  const arquivoEnv = path.join(raiz, ".env.development");
  if (!process.env.DATABASE_URL && fs.existsSync(arquivoEnv)) {
    process.loadEnvFile(arquivoEnv);
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL não definida. Suba o banco e confira o .env.development.",
    );
  }

  execSync("npm run build", { cwd: raiz, stdio: "inherit" });

  const porta = await portaLivre();
  const base = `http://localhost:${porta}`;
  const processo = spawn("npx", ["next", "start", "-p", String(porta)], {
    cwd: raiz,
    env: { ...process.env, DATABASE_URL: databaseUrl },
    detached: true, // permite matar o grupo inteiro (npx -> next -> node)
    stdio: "ignore",
  });
  await aguardarServidor(base);

  provide("baseUrl", base);
  provide("databaseUrl", databaseUrl);

  return () => {
    try {
      process.kill(-processo.pid, "SIGTERM");
    } catch {
      // grupo já encerrado
    }
  };
}
