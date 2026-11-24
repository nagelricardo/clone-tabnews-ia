import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { totalApiUrl } from '../tabnews.mjs'

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
}

const assets = {}
for (const file of [
  'index.html',
  '404.html',
  ...(
    await readdir('out/_next/static', { recursive: true, withFileTypes: true })
  )
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.slice('out/'.length)),
]) {
  assets[`/${file}`] = {
    body: (await readFile(`out/${file}`)).toString('base64'),
    type: contentTypes[extname(file)] ?? 'application/octet-stream',
  }
}

const worker = await readFile(new URL('./worker.mjs', import.meta.url), 'utf8')
await mkdir('dist/server', { recursive: true })
await writeFile(
  'dist/server/index.js',
  [
    `const assets = ${JSON.stringify(assets)}`,
    `const totalApiUrl = ${JSON.stringify(totalApiUrl)}`,
    worker,
  ].join('\n'),
)
