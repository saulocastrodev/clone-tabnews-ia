import pg from "pg";

// Prefere DATABASE_URL. Sem ela, monta a conexão a partir das credenciais
// separadas (POSTGRES_*), como no banco local do Docker.
export function configuracaoDoBanco(env = process.env) {
  const url = env.DATABASE_URL || urlAPartirDasCredenciais(env);
  if (!url) {
    throw new Error(
      "Defina DATABASE_URL (ou POSTGRES_USER, POSTGRES_PASSWORD e POSTGRES_DB) para conectar ao banco.",
    );
  }

  // Banco local do Docker não usa SSL; qualquer outro host (ex.: Neon) usa.
  const { hostname } = new URL(url);
  const local = hostname === "localhost" || hostname === "127.0.0.1";

  return {
    connectionString: url,
    ssl: local ? false : { rejectUnauthorized: true },
  };
}

function urlAPartirDasCredenciais(env) {
  const { POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB } = env;
  if (!POSTGRES_USER || !POSTGRES_DB) return undefined;

  const host = env.POSTGRES_HOST || "localhost";
  const porta = env.POSTGRES_PORT || "5432";
  const senha = POSTGRES_PASSWORD
    ? `:${encodeURIComponent(POSTGRES_PASSWORD)}`
    : "";

  return `postgres://${encodeURIComponent(POSTGRES_USER)}${senha}@${host}:${porta}/${encodeURIComponent(POSTGRES_DB)}`;
}

// Um único pool por processo, criado só na primeira consulta
let pool;

export function consultar(texto, valores) {
  pool ??= new pg.Pool({ ...configuracaoDoBanco(), max: 5 });
  return pool.query(texto, valores);
}
