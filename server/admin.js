import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { rateLimit } from 'express-rate-limit'

const scryptAsync = promisify(scrypt)
const digest = (value) => createHash('sha256').update(value).digest()

export const adminLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, skipSuccessfulRequests: true, standardHeaders: true, legacyHeaders: false })

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await scryptAsync(password, salt, 64)
  return `${salt.toString('hex')}:${key.toString('hex')}`
}

async function matchesHash(password, stored) {
  const [salt, key] = stored.split(':')
  const expected = Buffer.from(key, 'hex')
  const actual = await scryptAsync(password, Buffer.from(salt, 'hex'), expected.length)
  return timingSafeEqual(actual, expected)
}

// Senha trocada pelo painel (no banco) tem prioridade; sem ela vale o ADMIN_TOKEN do .env.
export function requireAdmin(adminToken, prisma) {
  return async (req, res, next) => {
    try {
      const token = (req.get('authorization') ?? '').replace(/^Bearer /, '')
      const saved = prisma ? await prisma.adminPassword.findUnique({ where: { id: 1 } }) : null
      if (saved) {
        if (!(await matchesHash(token, saved.hash))) return res.status(401).json({ error: 'Não autorizado.' })
        return next()
      }
      if (!adminToken || adminToken.length < 32) return res.status(503).json({ error: 'Moderação não configurada.' })
      if (!timingSafeEqual(digest(token), digest(adminToken))) return res.status(401).json({ error: 'Não autorizado.' })
      next()
    } catch (e) {
      next(e)
    }
  }
}
