// npm run moderar                       -> lista pendentes
// npm run moderar -- aprovar <id>       -> publica
// npm run moderar -- recusar <id>       -> recusa
const { API_URL = 'http://127.0.0.1:3001', ADMIN_TOKEN } = process.env
const [action, id] = process.argv.slice(2)

async function call(path, options) {
  const res = await fetch(`${API_URL}/api/admin/reviews${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${ADMIN_TOKEN}`, 'Content-Type': 'application/json' },
  })
  const body = await res.json()
  if (!res.ok) throw new Error(body.error)
  return body
}

if ((action === 'aprovar' || action === 'recusar') && id) {
  await call(`/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ approved: action === 'aprovar' }) })
  console.log('Feito.')
} else {
  const { items } = await call('')
  if (!items.length) console.log('Nenhuma avaliação pendente.')
  for (const r of items) console.log(`${r.id}  ${r.rating}/5  ${r.name}: ${r.comment ?? '(sem comentário)'}`)
}
