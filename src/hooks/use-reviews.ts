import { useCallback, useEffect, useState } from 'react'
import { getReviews, type Review, type ReviewPage } from '@/lib/api'

export function useReviews() {
  const [data, setData] = useState<ReviewPage | null>(null)
  const [items, setItems] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async (page: number) => {
    setLoading(true)
    setFailed(false)
    try {
      const next = await getReviews(page)
      setData(next)
      setItems((old) => (page === 1 ? next.items : [...old, ...next.items.filter((r) => !old.some((o) => o.id === r.id))]))
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load(1) }, [load])

  return {
    summary: data,
    items,
    loading,
    failed,
    hasMore: data?.hasMore ?? false,
    /** Próxima página; depois de uma falha, repete a que não chegou. */
    loadMore: () => load((data?.page ?? 0) + 1),
  }
}
