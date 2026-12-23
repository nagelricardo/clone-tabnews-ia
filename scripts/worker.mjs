/* global assets, totalApiUrl */

async function serveTotal() {
  const headers = new Headers({ 'Cache-Control': 'no-store' })
  try {
    const upstream = await fetch(totalApiUrl, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })
    const total = upstream.headers.get('x-pagination-total-rows')
    if (upstream.body) await upstream.body.cancel()
    if (upstream.ok && total && /^\d+$/.test(total)) {
      headers.set('X-Pagination-Total-Rows', total)
      return new Response(null, { status: 204, headers })
    }
  } catch {
    // Keep the page available when the upstream request fails.
  }
  return new Response(null, { status: 502, headers })
}

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      })
    }

    const { pathname } = new URL(request.url)
    if (pathname === '/api/tabnews-total') return serveTotal()

    const path = pathname === '/' ? '/index.html' : pathname
    const found = Object.hasOwn(assets, path)
    const asset = assets[found ? path : '/404.html']
    return new Response(
      request.method === 'HEAD'
        ? null
        : Uint8Array.from(atob(asset.body), (byte) => byte.charCodeAt(0)),
      {
        status: found ? 200 : 404,
        headers: { 'Content-Type': asset.type },
      },
    )
  },
}
