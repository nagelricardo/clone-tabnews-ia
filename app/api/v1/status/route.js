import { Pool } from 'pg'

export const dynamic = 'force-dynamic'

const pool = new Pool({
  host: process.env.POSTGRES_HOST ?? '127.0.0.1',
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  connectionTimeoutMillis: 5000,
  allowExitOnIdle: true,
})

pool.on('error', (error) => {
  console.error('Erro na conexão ociosa com o PostgreSQL', error)
})

const headers = { 'Cache-Control': 'no-store' }

export async function GET() {
  try {
    const {
      rows: [database],
    } = await pool.query(`
      SELECT current_setting('server_version') AS version,
             current_setting('max_connections')::integer AS max_connections,
             count(*)::integer AS opened_connections
      FROM pg_stat_activity
      WHERE backend_type = 'client backend'
    `)

    return Response.json(
      { updated_at: new Date().toISOString(), dependencies: { database } },
      { headers },
    )
  } catch (error) {
    console.error('Erro ao consultar o status do PostgreSQL', error)
    return Response.json(
      { error: 'Banco de dados indisponível' },
      { status: 503, headers },
    )
  }
}
