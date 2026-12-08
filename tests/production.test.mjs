import { once } from 'node:events'
import { createServer } from 'node:http'
import { afterAll, beforeAll, expect, test } from 'vitest'
import worker from '../dist/server/index.js'

const server = createServer(async (request, response) => {
  try {
    const result = await worker.fetch(
      new Request(new URL(request.url, baseUrl), { method: request.method }),
    )
    response.writeHead(result.status, Object.fromEntries(result.headers))
    response.end(Buffer.from(await result.arrayBuffer()))
  } catch (error) {
    response.destroy(error)
  }
})

let baseUrl

beforeAll(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

afterAll(async () => {
  if (!server.listening) return
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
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
  await response.body?.cancel()

  expect(response.status).toBe(404)
})
