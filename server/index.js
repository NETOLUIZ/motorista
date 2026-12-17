import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { createApp } from './app.js'

const { DATABASE_URL, IP_HASH_SECRET, ADMIN_TOKEN, PORT = 3001, TRUST_PROXY = '1' } = process.env
if (!DATABASE_URL || !IP_HASH_SECRET || IP_HASH_SECRET.length < 32) {
  console.error('Defina DATABASE_URL e IP_HASH_SECRET (32+ caracteres) no .env')
  process.exit(1)
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) })
const app = createApp({ prisma, ipSecret: IP_HASH_SECRET, adminToken: ADMIN_TOKEN, trustProxy: Number(TRUST_PROXY) })

// Só na máquina local: quem fica exposto na internet é o Nginx.
app.listen(PORT, process.env.HOST || '127.0.0.1', () => console.log(`API em http://127.0.0.1:${PORT}`))
