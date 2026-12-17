import { MessageSquare, Star } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Section } from '@/components/section'
import { Stars } from '@/components/stars'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useCountUp } from '@/hooks/use-count-up'
import type { useReviews } from '@/hooks/use-reviews'
import type { Summary } from '@/lib/api'
import { formatAverage, formatTotal, timeAgo } from '@/lib/format'

const ReviewForm = lazy(() => import('@/components/review-form'))

function Distribution({ summary }: { summary: Summary }) {
  const average = useCountUp(summary.average)
  return (
    <Card className="flex flex-col items-center gap-4 min-[360px]:flex-row">
      <div className="text-center">
        <p className="text-4xl font-extrabold">{formatAverage(average)}</p>
        <Stars value={Math.round(summary.average)} />
        <p className="text-sm text-muted-foreground">{formatTotal(summary.total)}</p>
      </div>
      <ul className="w-full min-w-0 flex-1">
        {(['5', '4', '3', '2', '1'] as const).map((n) => (
          <li key={n} className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex w-8 items-center gap-1">{n}<Star aria-label="estrelas" className="size-3" /></span>
            <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-border">
              <span className="bar block h-full origin-left bg-primary" style={{ transform: `scaleX(${summary.distribution[n] / summary.total})` }} />
            </span>
            <span className="w-8 text-right">{summary.distribution[n]}</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Só baixa o código do formulário quando o passageiro está chegando nele. */
function LazyForm() {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return setNear(true)
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && (setNear(true), io.disconnect()), { rootMargin: '600px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])

  const placeholder = <Skeleton className="mt-6 h-96 w-full rounded-2xl" />
  return <div ref={ref}>{near ? <Suspense fallback={placeholder}><ReviewForm /></Suspense> : placeholder}</div>
}

function ListSkeleton() {
  return (
    <div role="status" aria-label="Carregando avaliações" className="grid gap-2">
      {[0, 1, 2].map((i) => (
        <Card key={i} className="flex gap-4">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-full" />
          </div>
        </Card>
      ))}
    </div>
  )
}

export function Reviews({ reviews }: { reviews: ReturnType<typeof useReviews> }) {
  const { summary, items, loading, failed, hasMore, loadMore } = reviews

  return (
    <Section id="avaliacoes" title="Avaliações">
      {summary && summary.total > 0 && <Distribution summary={summary} />}

      {items.length > 0 && (
        <ul className="stagger mt-2 grid grid-cols-1 gap-2">
          {items.map((r) => (
            <li key={r.id}>
              <Card className="flex gap-4">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full border border-primary font-bold text-primary">
                  {[...r.name][0]?.toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <h3 className="min-w-0 truncate font-bold">{r.name.split(' ')[0]}</h3>
                    <time dateTime={r.createdAt} className="text-sm text-muted-foreground">{timeAgo(r.createdAt)}</time>
                  </div>
                  <Stars value={r.rating} />
                  {r.comment && <p className="mt-1 wrap-anywhere whitespace-pre-line">{r.comment}</p>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {loading && items.length === 0 && <ListSkeleton />}

      {summary && summary.total === 0 && (
        <Card className="flex flex-col items-center gap-2 py-8 text-center">
          <MessageSquare aria-hidden className="size-8 text-primary" />
          <p className="font-semibold">Seja o primeiro a avaliar</p>
        </Card>
      )}

      {failed && (
        <Card role="alert" className="mt-2 text-center">
          <p className="text-muted-foreground">Não foi possível carregar as avaliações.</p>
          <Button variant="outline" className="mt-2" onClick={loadMore}>Tentar de novo</Button>
        </Card>
      )}

      {hasMore && !failed && (
        <Button variant="outline" size="lg" className="mt-2" onClick={loadMore} disabled={loading}>
          {loading ? 'Carregando…' : 'Ver mais'}
        </Button>
      )}

      <LazyForm />
    </Section>
  )
}
