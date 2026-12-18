import { createHmac } from 'node:crypto'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { adminLimit, hashPassword, requireAdmin as adminAuth } from './admin.js'

const PAGE_SIZE = 5
const MAX_PER_DAY = 3

// Texto puro: remove tags e caracteres de controle (inclusive os invisíveis de direção).
const clean = (value) =>
  value
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '')
    .trim()

const newReview = z.object({
  name: z.string('Informe seu nome.').transform(clean)
    .pipe(z.string().min(1, 'Informe seu nome.').max(40, 'Use até 40 caracteres.')),
  rating: z.number('Escolha de 1 a 5 estrelas.').int('Escolha de 1 a 5 estrelas.')
    .min(1, 'Escolha de 1 a 5 estrelas.').max(5, 'Escolha de 1 a 5 estrelas.'),
  comment: z.string().transform(clean).pipe(z.string().max(300, 'Use até 300 caracteres.')).optional(),
})

export function reviewRoutes({ prisma, slugs, ipSecret, adminToken }) {
  const router = express.Router()

  router.get('/reviews/:slug', async (req, res) => {
    const { slug } = req.params
    if (!slugs.includes(slug)) return res.status(404).json({ error: 'Motorista não encontrado.' })
    const page = z.coerce.number().int().min(1).max(10_000).catch(1).parse(req.query.page)
    const where = { driverSlug: slug, approved: true }

    const [items, groups] = await prisma.$transaction([
      prisma.review.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: { id: true, name: true, rating: true, comment: true, createdAt: true },
      }),
      prisma.review.groupBy({ by: ['rating'], where, _count: { _all: true }, orderBy: { rating: 'asc' } }),
    ])

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const g of groups) distribution[g.rating] = g._count._all
    const total = Object.values(distribution).reduce((a, b) => a + b, 0)
    const sum = Object.entries(distribution).reduce((a, [rating, count]) => a + rating * count, 0)
    const average = total ? Math.round((sum / total) * 10) / 10 : 0

    res.json({ items, page, hasMore: page * PAGE_SIZE < total, total, average, distribution })
  })

  const flood = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Muitas tentativas. Tente novamente mais tarde.' } })

  router.post('/reviews/:slug', flood, async (req, res) => {
    const { slug } = req.params
    if (!slugs.includes(slug)) return res.status(404).json({ error: 'Motorista não encontrado.' })
    // Honeypot: responde como sucesso para o robô não perceber.
    if (req.body?.website) return res.status(201).json({ ok: true })

    const parsed = newReview.safeParse(req.body ?? {})
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message]))
      return res.status(400).json({ error: 'Confira os campos.', fields })
    }

    const ipHash = createHmac('sha256', ipSecret).update(req.ip ?? '').digest('hex')
    const created = await prisma.$transaction(async (tx) => {
      // Trava por IP: envios simultâneos não furam o limite.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${ipHash}))`
      const recent = await tx.review.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - 86_400_000) } } })
      if (recent >= MAX_PER_DAY) return null
      const { name, rating, comment } = parsed.data
      return tx.review.create({ data: { driverSlug: slug, name, rating, comment: comment || null, ipHash } })
    })

    if (!created) return res.status(429).json({ error: 'Limite de 3 avaliações por dia atingido.' })
    res.status(201).json({ ok: true })
  })

  const requireAdmin = adminAuth(adminToken, prisma)

  router.get('/admin/reviews', adminLimit, requireAdmin, async (_req, res) => {
    const items = await prisma.review.findMany({
      where: { approved: false, rejectedAt: null },
      orderBy: { createdAt: 'asc' },
      take: 100,
      select: { id: true, driverSlug: true, name: true, rating: true, comment: true, createdAt: true },
    })
    res.json({ items })
  })

  router.patch('/admin/reviews/:id', adminLimit, requireAdmin, async (req, res) => {
    const body = z.object({ approved: z.boolean() }).safeParse(req.body)
    if (!body.success) return res.status(400).json({ error: 'Envie { "approved": true | false }.' })
    const { approved } = body.data
    const { count } = await prisma.review.updateMany({
      where: { id: req.params.id },
      data: { approved, rejectedAt: approved ? null : new Date() },
    })
    if (!count) return res.status(404).json({ error: 'Avaliação não encontrada.' })
    res.json({ ok: true })
  })

  // Troca a senha de moderação: quem está logado (cabeçalho Authorization) define a nova.
  router.post('/admin/password', adminLimit, requireAdmin, async (req, res) => {
    const body = z.object({ password: z.string('Informe a nova senha.').trim().min(12, 'Use ao menos 12 caracteres.').max(128, 'Use até 128 caracteres.') }).safeParse(req.body)
    if (!body.success) return res.status(400).json({ error: body.error.issues[0].message })
    const hash = await hashPassword(body.data.password)
    await prisma.adminPassword.upsert({ where: { id: 1 }, update: { hash }, create: { id: 1, hash } })
    res.json({ ok: true })
  })

  return router
}
