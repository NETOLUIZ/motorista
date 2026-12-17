// Grava a página já renderizada no index.html: o passageiro vê o conteúdo antes do JavaScript baixar.
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.tsx')
  const file = 'dist/index.html'
  const html = await readFile(file, 'utf8')
  const empty = '<div id="root"></div>'
  if (!html.includes(empty)) throw new Error('index.html sem <div id="root">')
  await writeFile(file, html.replace(empty, () => `<div id="root">${render()}</div>`))
} finally {
  await vite.close()
}
