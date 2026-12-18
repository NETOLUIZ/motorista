import { createHash, timingSafeEqual } from 'node:crypto'
import { rateLimit } from 'express-rate-limit'

const digest = (value) => createHash('sha256').update(value).digest()

export const adminLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false })

export function requireAdmin(adminToken) {
  return (req, res, next) => {
    if (!adminToken || adminToken.length < 32) return res.status(503).json({ error: 'Moderação não configurada.' })
    const token = (req.get('authorization') ?? '').replace(/^Bearer /, '')
    if (!timingSafeEqual(digest(token), digest(adminToken))) return res.status(401).json({ error: 'Não autorizado.' })
    next()
  }
}
