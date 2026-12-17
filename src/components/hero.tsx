import { Car, MapPin, MessageCircle, Star } from 'lucide-react'
import type { CSSProperties } from 'react'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCountUp } from '@/hooks/use-count-up'
import { fotos, links, perfil, whatsappUrl } from '@/config/perfil'
import type { Summary } from '@/lib/api'
import { formatAverage, formatTotal } from '@/lib/format'
import { external } from '@/lib/utils'

const step = (i: number) => ({ '--i': i }) as CSSProperties

export function Hero({ summary, failed }: { summary: Summary | null; failed: boolean }) {
  const average = useCountUp(summary?.average ?? 0)
  return (
    <header className="flex flex-col items-center text-center">
      <div className="flex w-full justify-end"><ThemeToggle /></div>

      <div className="enter halo rounded-full p-1" style={step(0)}>
        <img data-tilt src={fotos.avatar.src} alt={fotos.avatar.alt} width={120} height={120} fetchPriority="high"
          className="relative size-30 rounded-full border-2 border-background bg-card object-cover transition-transform duration-150" />
      </div>

      <h1 className="enter gold-sweep mt-4 text-4xl font-extrabold tracking-tight" style={step(1)}>{perfil.nome}</h1>
      <p className="enter text-muted-foreground" style={step(2)}>{perfil.subtitulo}</p>

      <p className="enter mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium" style={step(3)}>
        <MapPin aria-hidden className="size-4 text-primary" />
        {perfil.cidade}
      </p>

      <a href="#avaliacoes" className="enter mt-2 flex min-h-11 items-center justify-center gap-2 rounded-lg px-2" style={step(4)}>
        {summary && summary.total > 0 ? (
          <>
            <span className="text-3xl font-extrabold">{formatAverage(average)}</span>
            <Star aria-label="estrelas" className="size-6 fill-primary text-primary" />
            <span className="text-muted-foreground">· {formatTotal(summary.total)}</span>
          </>
        ) : summary || failed ? (
          <>
            <Star aria-hidden className="size-5 text-primary" />
            <span className="text-muted-foreground">{failed ? 'Ver avaliações' : 'Seja o primeiro a avaliar'}</span>
          </>
        ) : (
          <Skeleton className="h-8 w-48" />
        )}
      </a>

      <div id="chamar" className="enter mt-4 flex w-full flex-col gap-2" style={step(5)}>
        <Button asChild size="lg" className="shine">
          <a {...external(links.korenDriver)}><Car aria-hidden />Chamar corrida particular</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a {...external(whatsappUrl)}><MessageCircle aria-hidden />Falar no WhatsApp</a>
        </Button>
      </div>
    </header>
  )
}
