import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import next from 'next'
import { Client } from 'pg'
import { afterAll, beforeAll, expect, test } from 'vitest'

if (existsSync('.env.development')) process.loadEnvFile('.env.development')

const hostname = '127.0.0.1'
const server = createServer()
let app
let baseUrl

beforeAll(async () => {
  server.listen(0, hostname)
  await once(server, 'listening')
  const { port } = server.address()
  baseUrl = `http://${hostname}:${port}`
  app = next({ dev: false, hostname, port, httpServer: server })
  await app.prepare()
  server.on('request', app.getRequestHandler())
}, 30_000)

afterAll(async () => {
  if (server.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
  }
  await app?.close()
})

test('a home retorna 200 e exibe Em Construção', async () => {
  const response = await fetch(baseUrl, { redirect: 'manual' })
  const html = await response.text()

  expect(response.status).toBe(200)
  expect(html).toMatch(/<h1(?:\s[^>]*)?>Em Construção<\/h1>/)
})

test('um endereço inexistente retorna 404', async () => {
  const response = await fetch(`${baseUrl}/rota-inexistente`, {
    redirect: 'manual',
  })
  await response.text()

  expect(response.status).toBe(404)
})

test('consulta a rota de status sem assertion', async () => {
  const response = await fetch(`${baseUrl}/api/v1/status`)
  await response.json()
})

test('a rota de status retorna a hora atual e as conexões reais do PostgreSQL', async () => {
  const url = `${baseUrl}/api/v1/status`
  const baseline = await fetch(url)
  expect(baseline.status).toBe(200)
  const { dependencies } = await baseline.json()

  const client = new Client({
    host: process.env.POSTGRES_HOST ?? '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
    connectionTimeoutMillis: 5000,
  })
  try {
    await client.connect()
    const version = await client.query('SHOW server_version')
    const limit = await client.query('SHOW max_connections')
    const startedAt = Date.now()
    const response = await fetch(url)
    const receivedAt = Date.now()
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')

    const status = await response.json()
    const updatedAt = new Date(status.updated_at)
    expect(status.updated_at).toBe(updatedAt.toISOString())
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(startedAt)
    expect(updatedAt.getTime()).toBeLessThanOrEqual(receivedAt)
    expect(status.dependencies.database).toEqual({
      version: version.rows[0].server_version,
      max_connections: Number(limit.rows[0].max_connections),
      opened_connections: dependencies.database.opened_connections + 1,
    })
  } finally {
    await client.end()
  }
})
