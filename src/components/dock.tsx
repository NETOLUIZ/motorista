import { Car, MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { links, whatsappUrl } from '@/config/perfil'
import { cn, external } from '@/lib/utils'

/** Barra com os botões de chamar, que sobe quando os do topo saem da tela. */
export function Dock() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const target = document.getElementById('chamar')
    if (!target || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    io.observe(target)
    return () => io.disconnect()
  }, [])

  return (
    <div inert={!shown}
      className={cn('dock fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 px-4 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300', !shown && 'translate-y-full')}>
      <div className="mx-auto flex max-w-md gap-2">
        <Button asChild className="shine min-h-12 flex-1">
          <a {...external(links.korenDriver)}><Car aria-hidden />Chamar corrida</a>
        </Button>
        <Button asChild variant="outline" className="size-12 shrink-0 p-0">
          <a {...external(whatsappUrl)} aria-label="Falar no WhatsApp"><MessageCircle aria-hidden /></a>
        </Button>
      </div>
    </div>
  )
}
