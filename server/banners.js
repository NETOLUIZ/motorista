import express from 'express'
import sharp from 'sharp'
import { z } from 'zod'
import { adminLimit, requireAdmin } from './admin.js'

const MAX_UPLOAD = 6 * 1024 * 1024
const MAX_BANNERS = 30
const text = (max, msg) => z.string().transform((v) => v.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069<>]/g, '').trim()).pipe(z.string().min(1, msg).max(max, `Use até ${max} caracteres.`))
const meta = z.object({
  name: text(60, 'Informe o nome do negócio.'),
  // Só http(s): impede javascript: e afins no link do banner.
  url: z.string().trim().max(300).refine((v) => !v || /^https?:\/\/[^\s]+$/i.test(v), 'O link precisa começar com http:// ou https://').optional(),
})

export function bannerRoutes({ prisma, adminToken }) {
  const router = express.Router()
  const admin = [adminLimit, requireAdmin(adminToken, prisma)]

  router.get('/banners', async (_req, res) => {
    const items = await prisma.banner.findMany({ orderBy: { createdAt: 'asc' }, select: { id: true, name: true, url: true } })
    res.set('Cache-Control', 'no-cache').json({ items })
  })

  router.get('/banners/:id/image', async (req, res) => {
    const banner = await prisma.banner.findUnique({ where: { id: req.params.id }, select: { image: true } })
    if (!banner) return res.status(404).json({ error: 'Banner não encontrado.' })
    res.set({ 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }).send(Buffer.from(banner.image))
  })

  // Corpo = a imagem; nome e link vão na query (?name=...&url=...).
  router.post('/admin/banners', ...admin, express.raw({ type: 'image/*', limit: MAX_UPLOAD }), async (req, res) => {
    const parsed = meta.safeParse({ name: req.query.name ?? '', url: req.query.url || undefined })
    if (!parsed.success) {
      const fields = Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message]))
      return res.status(400).json({ error: 'Confira os campos.', fields })
    }
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ error: 'Envie uma imagem JPG, PNG ou WebP.', fields: { image: 'Escolha uma imagem.' } })
    if ((await prisma.banner.count()) >= MAX_BANNERS) return res.status(409).json({ error: `Limite de ${MAX_BANNERS} banners. Apague algum antes.` })

    let image
    try {
      // Reencodar descarta metadados e qualquer conteúdo que não seja imagem.
      image = await sharp(req.body, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize(1280, 720, { fit: 'cover' })
        .webp({ quality: 82 })
        .toBuffer()
    } catch {
      return res.status(400).json({ error: 'Não foi possível ler a imagem. Use JPG, PNG ou WebP.', fields: { image: 'Arquivo inválido.' } })
    }
    const { id } = await prisma.banner.create({ data: { ...parsed.data, url: parsed.data.url || null, image }, select: { id: true } })
    res.status(201).json({ ok: true, id })
  })

  router.delete('/admin/banners/:id', ...admin, async (req, res) => {
    const { count } = await prisma.banner.deleteMany({ where: { id: req.params.id } })
    if (!count) return res.status(404).json({ error: 'Banner não encontrado.' })
    res.json({ ok: true })
  })

  return router
}
