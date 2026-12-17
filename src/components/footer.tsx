import { Code2, Instagram, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { instagramUrl, links, perfil, whatsappUrl } from '@/config/perfil'
import { external } from '@/lib/utils'

const items = [
  { label: 'Instagram', url: instagramUrl, icon: Instagram },
  { label: 'WhatsApp', url: whatsappUrl, icon: MessageCircle },
  { label: 'Korentech', url: links.korentech, icon: Code2 },
]

export function Footer() {
  return (
    <footer className="mt-12 border-t border-border pt-6 text-center">
      <nav aria-label="Links" className="flex flex-wrap justify-center gap-2">
        {items.map(({ label, url, icon: Icon }) => (
          <Button key={label} asChild variant="ghost">
            <a {...external(url)}><Icon aria-hidden className="text-primary" />{label}</a>
          </Button>
        ))}
      </nav>
      <p className="mt-4 text-sm text-muted-foreground">© {new Date().getFullYear()} {perfil.nome} · Korentech</p>
    </footer>
  )
}
