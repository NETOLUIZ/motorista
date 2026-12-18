import { ChevronLeft, ChevronRight, Megaphone } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getBanners, type Banner } from '@/lib/api'
import { whatsappUrl } from '@/config/perfil'
import { cn, external } from '@/lib/utils'

const slideClass = 'aspect-video w-full shrink-0 snap-center overflow-hidden rounded-2xl border border-border bg-card'

/** Carrossel de divulgação gratuita de negócios. O último slide convida a anunciar. */
export function Banners() {
  const track = useRef<HTMLUListElement>(null)
  const paused = useRef(false)
  const [index, setIndex] = useState(0)
  const [banners, setBanners] = useState<Banner[]>([])
  const total = banners.length + 1

  const go = useCallback((i: number) => {
    const el = track.current
    if (!el) return
    const next = (i + total) % total
    el.scrollTo({ left: next * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [total])

  useEffect(() => { getBanners().then(setBanners).catch(() => {}) }, [])

  // Passa sozinho a cada 5 s, exceto com movimento reduzido, mouse/foco em cima ou só um slide.
  useEffect(() => {
    if (total < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => !paused.current && !document.hidden && go(index + 1), 5000)
    return () => clearInterval(id)
  }, [go, index, total])

  const pause = (value: boolean) => () => { paused.current = value }

  return (
    <Section id="divulgue" title="Divulgue seu negócio">
      <p className="mb-2 text-muted-foreground">Espaço gratuito para negócios locais. Veja quem está por aqui:</p>
      <Card className="mb-2 text-sm">
        <p className="font-semibold">Como enviar seu banner</p>
        <ul className="mt-1 list-disc pl-5 text-muted-foreground">
          <li>Tamanho: <strong className="text-foreground">1280 × 720 px</strong> (formato horizontal 16:9). Mínimo: 960 × 540 px.</li>
          <li>Arquivo: JPG, PNG ou WebP, com até 2 MB.</li>
          <li>Deixe o texto e a logo longe das bordas, porque as pontas podem ser cortadas em telas menores.</li>
          <li>Mande a imagem e o link do seu negócio (site, Instagram ou WhatsApp) no WhatsApp.</li>
        </ul>
      </Card>
      <div role="region" aria-roledescription="carrossel" aria-label="Negócios parceiros" className="relative"
        onMouseEnter={pause(true)} onMouseLeave={pause(false)} onFocus={pause(true)} onBlur={pause(false)} onTouchStart={pause(true)} onTouchEnd={pause(false)}>
        <ul ref={track} tabIndex={0} aria-label="Banners"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory gap-0 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {banners.map((b, i) => (
            <li key={b.id} role="group" aria-roledescription="slide" aria-label={`${i + 1} de ${total}`} className={slideClass}>
              {b.url ? (
                <a {...external(b.url)} className="block size-full">
                  <img src={`/api/banners/${b.id}/image`} alt={b.name} width={960} height={540} loading="lazy" decoding="async" className="size-full object-cover" />
                </a>
              ) : (
                <img src={`/api/banners/${b.id}/image`} alt={b.name} width={960} height={540} loading="lazy" decoding="async" className="size-full object-cover" />
              )}
            </li>
          ))}
          <li role="group" aria-roledescription="slide" aria-label={`${total} de ${total}`} className={cn(slideClass, 'flex flex-col items-center justify-center gap-2 border-dashed border-primary p-4 text-center')}>
            <Megaphone aria-hidden className="size-8 text-primary" />
            <p className="text-lg font-bold">Seu negócio aqui</p>
            <p className="text-sm text-muted-foreground">Divulgação gratuita. Chame no WhatsApp.</p>
            <Button asChild size="default"><a {...external(whatsappUrl)}>Quero anunciar</a></Button>
          </li>
        </ul>
        {total > 1 && (
          <>
            <Button variant="ghost" size="icon" aria-label="Banner anterior" onClick={() => go(index - 1)}
              className="absolute top-1/2 left-1 -translate-y-1/2 bg-background/70 backdrop-blur"><ChevronLeft aria-hidden /></Button>
            <Button variant="ghost" size="icon" aria-label="Próximo banner" onClick={() => go(index + 1)}
              className="absolute top-1/2 right-1 -translate-y-1/2 bg-background/70 backdrop-blur"><ChevronRight aria-hidden /></Button>
            <div className="mt-2 flex justify-center gap-1">
              {Array.from({ length: total }, (_, i) => (
                <button key={i} type="button" aria-label={`Ir para o banner ${i + 1}`} aria-current={i === index} onClick={() => go(i)}
                  className="grid size-6 place-items-center"><span className={cn('size-2 rounded-full transition-colors', i === index ? 'bg-primary' : 'bg-border')} /></button>
              ))}
            </div>
          </>
        )}
      </div>
    </Section>
  )
}
