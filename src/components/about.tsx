import { Section } from '@/components/section'
import { Card } from '@/components/ui/card'
import { fotos, perfil } from '@/config/perfil'

export function About() {
  return (
    <Section id="sobre" title="Sobre mim">
      <Card><p>{perfil.sobre}</p></Card>
      <ul className="stagger mt-2 grid grid-cols-2 gap-2">
        {fotos.galeria.map((foto) => (
          <li key={foto.src}>
            <img src={foto.src} alt={foto.alt} width={600} height={750} loading="lazy" decoding="async" data-tilt
              className="aspect-4/5 h-auto w-full rounded-2xl border border-border bg-card object-cover transition-transform duration-150" />
          </li>
        ))}
      </ul>
    </Section>
  )
}
