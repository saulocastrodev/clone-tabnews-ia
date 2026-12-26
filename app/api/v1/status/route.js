import { consultar } from "../../../../lib/banco";

// Sempre consulta o banco na hora da requisição, sem cache do Next.js
export const dynamic = "force-dynamic";

export async function GET() {
  const {
    rows: [banco],
  } = await consultar(`
    SELECT
      current_setting('server_version') AS versao,
      current_setting('max_connections')::int AS max_conexoes,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS conexoes_abertas
  `);

  return Response.json({
    updated_at: new Date().toISOString(),
    dependencies: {
      database: {
        version: banco.versao,
        max_connections: banco.max_conexoes,
        opened_connections: banco.conexoes_abertas,
      },
    },
  });
}
