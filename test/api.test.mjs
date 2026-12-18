// Precisa de um PostgreSQL de teste já migrado: TEST_DATABASE_URL=... npm test
// ATENÇÃO: apaga a tabela Review do banco informado.
import assert from 'node:assert/strict'
import { after, beforeEach, test } from 'node:test'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { createApp } from '../server/app.js'

const url = process.env.TEST_DATABASE_URL
const skip = !url && 'defina TEST_DATABASE_URL'
const adminToken = 't'.repeat(40)
let prisma, server, base

if (!skip) {
  prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
  server = createApp({ prisma, ipSecret: 's'.repeat(40), adminToken }).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}`
}
beforeEach(async () => { if (!skip) await prisma.review.deleteMany() })
after(async () => { server?.close(); await prisma?.$disconnect() })

async function call(path, { method = 'GET', body, ip = '10.0.0.1', token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip, ...(token && { Authorization: `Bearer ${token}` }) },
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  })
  return { status: res.status, body: await res.json() }
}
const send = (body, ip) => call('/api/reviews/luiz', { method: 'POST', body, ip })

test('avaliação nova só aparece depois de aprovada', { skip }, async () => {
  assert.equal((await send({ name: 'Ana', rating: 5, comment: 'Ótimo' })).status, 201)
  assert.equal((await call('/api/reviews/luiz')).body.total, 0)

  const [pending] = (await call('/api/admin/reviews', { token: adminToken })).body.items
  const patch = await call(`/api/admin/reviews/${pending.id}`, { method: 'PATCH', body: { approved: true }, token: adminToken })
  assert.equal(patch.status, 200)

  const { body } = await call('/api/reviews/luiz')
  assert.equal(body.total, 1)
  assert.equal(body.average, 5)
  assert.equal(body.items[0].ipHash, undefined)
})

test('média, distribuição e paginação são do servidor', { skip }, async () => {
  await prisma.review.createMany({
    data: [5, 5, 5, 4, 4, 3, 1].map((rating, i) => ({ driverSlug: 'luiz', name: `P${i}`, rating, approved: true, ipHash: 'x' })),
  })
  const first = (await call('/api/reviews/luiz')).body
  assert.equal(first.items.length, 5)
  assert.equal(first.hasMore, true)
  assert.equal(first.average, 3.9)
  assert.deepEqual(first.distribution, { 1: 1, 2: 0, 3: 1, 4: 2, 5: 3 })
  const second = (await call('/api/reviews/luiz?page=2')).body
  assert.equal(second.items.length, 2)
  assert.equal(second.hasMore, false)
})

test('limite de 3 por IP, mesmo em envios simultâneos', { skip }, async () => {
  const results = await Promise.all(Array.from({ length: 6 }, () => send({ name: 'Bia', rating: 4 }, '10.0.0.2')))
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 201, 201, 429, 429, 429])
  const rows = await prisma.review.findMany()
  assert.equal(rows.length, 3)
  assert.ok(rows.every((r) => !r.ipHash.includes('10.0.0.2')))
})

test('valida, limpa HTML e ignora robô', { skip }, async () => {
  const invalid = await send({ name: '<b></b>', rating: 9, comment: 'a'.repeat(301) }, '10.0.0.3')
  assert.equal(invalid.status, 400)
  assert.deepEqual(Object.keys(invalid.body.fields).sort(), ['comment', 'name', 'rating'])

  await send({ name: 'Caio<script>x</script>', rating: 5, comment: '<img src=x onerror=alert(1)>oi' }, '10.0.0.3')
  const [saved] = await prisma.review.findMany()
  assert.equal(saved.name, 'Caiox')
  assert.equal(saved.comment, 'oi')

  assert.equal((await send({ name: 'Bot', rating: 5, website: 'http://spam' }, '10.0.0.4')).status, 201)
  assert.equal(await prisma.review.count(), 1)
  assert.equal((await send('{quebrado', '10.0.0.5')).status, 400)
})

test('moderação exige o token e o slug precisa existir', { skip }, async () => {
  assert.equal((await call('/api/admin/reviews')).status, 401)
  assert.equal((await call('/api/admin/reviews/abc', { method: 'PATCH', body: { approved: true }, token: 'errado' })).status, 401)
  assert.equal((await call('/api/reviews/outro')).status, 404)
})

test('trocar a senha de moderação: a nova vale, a antiga e o .env deixam de valer', { skip }, async () => {
  await prisma.adminPassword.deleteMany()
  const novaSenha = 'uma-senha-nova-forte-123'
  const change = (password, token) => call('/api/admin/password', { method: 'POST', body: { password }, token })

  assert.equal((await change(novaSenha, 'errada')).status, 401)
  assert.equal((await change('curta', adminToken)).status, 400)
  assert.equal((await change(novaSenha, adminToken)).status, 200)

  assert.equal((await call('/api/admin/reviews', { token: novaSenha })).status, 200)
  assert.equal((await call('/api/admin/reviews', { token: adminToken })).status, 401)
  assert.equal((await call('/api/admin/reviews', { token: 'x' })).status, 401)

  assert.equal((await change('outra-senha-nova-456', novaSenha)).status, 200)
  assert.equal((await call('/api/admin/reviews', { token: novaSenha })).status, 401)
  await prisma.adminPassword.deleteMany() // volta a valer o ADMIN_TOKEN do .env
  assert.equal((await call('/api/admin/reviews', { token: adminToken })).status, 200)
})
