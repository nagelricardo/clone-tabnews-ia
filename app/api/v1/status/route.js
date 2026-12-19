import { Pool } from 'pg'
import { databaseConfig } from '../../../../infra/database.mjs'

export const dynamic = 'force-dynamic'

const pool = new Pool({
  ...databaseConfig(),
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
