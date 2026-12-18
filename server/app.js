import { fileURLToPath } from 'node:url'
import compression from 'compression'
import express from 'express'
import helmet from 'helmet'
import { bannerRoutes } from './banners.js'
import { reviewRoutes } from './reviews.js'

const dist = fileURLToPath(new URL('../dist', import.meta.url))

export function createApp({ prisma, slugs = ['luiz'], ipSecret, adminToken, trustProxy = 1 }) {
  const app = express()
  app.set('trust proxy', trustProxy)
  app.use(helmet())
  app.use(compression())

  app.use('/api', bannerRoutes({ prisma, adminToken }))
  app.use('/api', express.json({ limit: '4kb' }), reviewRoutes({ prisma, slugs, ipSecret, adminToken }))
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Rota não encontrada.' }))

  app.get('/', (_req, res) => res.redirect('/luiz'))
  app.use('/assets', express.static(`${dist}/assets`, { immutable: true, maxAge: '1y' }))
  app.use(express.static(dist, { index: false, maxAge: '1h' }))
  app.get('/luiz', (_req, res) => res.sendFile('index.html', { root: dist }))
  app.get('/moderar', (_req, res) => res.sendFile('moderar.html', { root: dist }))

  app.use((err, _req, res, _next) => {
    const status = err.status ?? 500
    if (status >= 500) console.error(err)
    res.status(status).json({ error: status >= 500 ? 'Erro interno. Tente novamente.' : 'Requisição inválida.' })
  })

  return app
}
