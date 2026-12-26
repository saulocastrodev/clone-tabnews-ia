import pg from "pg";

// Um único pool por processo: cada requisição reaproveita conexões em vez de abrir novas
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
});

export function consultar(texto, valores) {
  return pool.query(texto, valores);
}
