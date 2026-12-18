import { perfil } from '@/config/perfil'

export type Review = { id: string; name: string; rating: number; comment: string | null; createdAt: string }
export type Summary = { average: number; total: number; distribution: Record<'1' | '2' | '3' | '4' | '5', number> }
export type ReviewPage = Summary & { items: Review[]; page: number; hasMore: boolean }
export type NewReview = { name: string; rating: number; comment: string; website: string }

const url = `/api/reviews/${perfil.slug}`

export async function getReviews(page: number): Promise<ReviewPage> {
  const res = await fetch(`${url}?page=${page}`)
  if (!res.ok) throw new Error('Não foi possível carregar as avaliações.')
  return res.json()
}

export class ApiError extends Error {
  fields: Record<string, string>
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message)
    this.fields = fields
  }
}

export async function postReview(review: NewReview) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  }).catch(() => null)
  if (res?.ok) return
  const body = await res?.json().catch(() => null)
  throw new ApiError(body?.error ?? 'Sem conexão. Tente novamente.', body?.fields)
}

export type Banner = { id: string; name: string; url: string | null }

export async function getBanners(): Promise<Banner[]> {
  const res = await fetch('/api/banners')
  if (!res.ok) throw new Error('Não foi possível carregar os banners.')
  return (await res.json()).items
}
