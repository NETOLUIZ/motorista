import type { Banner, Review } from '@/lib/api'

export class Unauthorized extends Error {}

async function request<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api/admin${path}`, {
    ...init,
    cache: 'no-store',
    headers: { Authorization: `Bearer ${token}`, ...init.headers },
  }).catch(() => null)
  if (!res) throw new Error('Sem conexão. Tente novamente.')
  if (res.status === 401) throw new Unauthorized('Senha incorreta.')
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.fields?.image ?? body?.fields?.name ?? body?.fields?.url ?? body?.error ?? 'Muitas tentativas. Aguarde alguns minutos.')
  return body as T
}

const json = { 'Content-Type': 'application/json' }

export const listPending = (token: string) => request<{ items: Review[] }>(token, '/reviews', { headers: json })

export const moderate = (token: string, id: string, approved: boolean) =>
  request(token, `/reviews/${encodeURIComponent(id)}`, { method: 'PATCH', headers: json, body: JSON.stringify({ approved }) })

export async function listBanners(): Promise<Banner[]> {
  const res = await fetch('/api/banners', { cache: 'no-store' }).catch(() => null)
  if (!res?.ok) throw new Error('Não foi possível carregar os banners.')
  return (await res.json()).items
}

export function addBanner(token: string, file: File, name: string, url: string) {
  const query = new URLSearchParams({ name, ...(url && { url }) })
  return request(token, `/banners?${query}`, { method: 'POST', headers: { 'Content-Type': file.type }, body: file })
}

export const removeBanner = (token: string, id: string) =>
  request(token, `/banners/${encodeURIComponent(id)}`, { method: 'DELETE' })

export const changePassword = (token: string, password: string) =>
  request(token, '/password', { method: 'POST', headers: json, body: JSON.stringify({ password }) })
