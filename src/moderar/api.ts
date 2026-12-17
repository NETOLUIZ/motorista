import type { Review } from '@/lib/api'

export class Unauthorized extends Error {}

export async function adminFetch<T>(token: string, path = '', init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/admin/reviews${path}`, {
    ...init,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  }).catch(() => null)
  if (!res) throw new Error('Sem conexão. Tente novamente.')
  if (res.status === 401) throw new Unauthorized('Senha incorreta.')
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? 'Muitas tentativas. Aguarde alguns minutos.')
  return body as T
}

export const listPending = (token: string) => adminFetch<{ items: Review[] }>(token)

export const moderate = (token: string, id: string, approved: boolean) =>
  adminFetch(token, `/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ approved }) })
