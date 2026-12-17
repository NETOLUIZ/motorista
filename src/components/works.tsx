import { BookOpen, Car, ChevronRight, Code2, Instagram, Store, type LucideIcon } from 'lucide-react'
import { Section } from '@/components/section'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { instagramUrl, links } from '@/config/perfil'
import { cn, external } from '@/lib/utils'

type Work = { title: string; text: string; icon: LucideIcon; url: string; featured?: boolean }

const works: Work[] = [
  { title: 'KorenDriver', text: 'Corridas particulares com preço combinado e atendimento direto.', icon: Car, url: links.korenDriver, featured: true },
  { title: 'Korentech', text: 'Minha software house. Crio sistemas e apps para negócios.', icon: Code2, url: links.korentech },
  { title: 'Tem na Área', text: 'Plataforma para comércios venderem online: cardápio, loja e pedidos.', icon: Store, url: links.temNaArea },
  { title: 'Catálogo Digital', text: 'Vitrine online para lojas mostrarem os produtos e receberem pedidos.', icon: BookOpen, url: links.catalogoDigital },
]

export function Works() {
  return (
    <Section id="trabalhos" title="Meus trabalhos">
      <div className="stagger grid grid-cols-1 gap-2">
        {works.map(({ title, text, icon: Icon, url, featured }) => (
          <Card key={title} data-tilt={featured || undefined} className={cn(featured && 'border-primary p-6')}>
            <Icon aria-hidden className={cn('text-primary', featured ? 'size-10' : 'size-6')} />
            <h3 className={cn('mt-2 font-bold', featured ? 'text-2xl' : 'text-lg')}>{title}</h3>
            <p className="text-muted-foreground">{text}</p>
            {featured ? (
              <Button asChild size="lg" className="mt-4">
                <a {...external(url)}>Chamar no app<ChevronRight aria-hidden /></a>
              </Button>
            ) : (
              <Button asChild variant="link" className="mt-2">
                <a {...external(url)} aria-label={`Ver mais sobre ${title}`}>Ver mais<ChevronRight aria-hidden /></a>
              </Button>
            )}
          </Card>
        ))}
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Instagram aria-hidden className="size-6 shrink-0 text-primary" />
            <div className="min-w-0">
              <h3 className="text-lg font-bold">Instagram</h3>
              <p className="truncate text-muted-foreground">@{links.instagramUsuario || 'seu_usuario'}</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <a {...external(instagramUrl)}>Seguir</a>
          </Button>
        </Card>
      </div>
    </Section>
  )
}
