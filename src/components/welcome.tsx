import { ArrowRight, Gift } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Button } from '@/components/ui/button'
import { fotos, perfil } from '@/config/perfil'

const AUTO_CLOSE = 7000 // contado a partir de quando a animação começa
const MAX_WAIT = 12000 // se a internet não entregar a animação, fecha assim mesmo

function greeting() {
  const hour = Number(new Intl.DateTimeFormat('pt-BR', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Fortaleza' }).format())
  return hour >= 5 && hour < 12 ? 'Bom dia!' : hour >= 12 && hour < 18 ? 'Boa tarde!' : 'Boa noite!'
}

/** De 1º de dezembro a 6 de janeiro (Dia de Reis), no horário de Fortaleza. */
function festiveSeason() {
  const [month, day] = new Intl.DateTimeFormat('en-CA', { month: '2-digit', day: '2-digit', timeZone: 'America/Fortaleza' })
    .format().split('-').map(Number)
  return month === 12 || (month === 1 && day <= 6)
}

/**
 * Tela de boas-vindas. Quem decide se ela aparece é o public/theme.js (classe "welcome" no <html>),
 * antes da primeira pintura, para a página não piscar antes da saudação.
 */
export function Welcome({ onClose }: { onClose: () => void }) {
  const [hello, setHello] = useState('Olá!')
  const [festive, setFestive] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [figure, setFigure] = useState(fotos.saudacao.src)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setHello(greeting())
    setFestive(festiveSeason())
    button.current?.focus({ preventScroll: true })
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let timer = still ? 0 : window.setTimeout(() => setLeaving(true), MAX_WAIT)
    // Só baixa a animação se a saudação vai mesmo aparecer
    const animation = new Image()
    if (!still && document.documentElement.classList.contains('welcome')) {
      animation.onload = () => {
        setFigure(fotos.saudacao.animado)
        clearTimeout(timer)
        timer = window.setTimeout(() => setLeaving(true), AUTO_CLOSE)
      }
      animation.src = fotos.saudacao.animado
    }
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setLeaving(true)
    document.addEventListener('keydown', escape)
    return () => {
      animation.onload = null
      clearTimeout(timer)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem('boas-vindas', '1') } catch { /* navegação privada */ }
      document.documentElement.classList.remove('welcome')
      onClose()
    }, 350)
    return () => clearTimeout(timer)
  }, [leaving, onClose])

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="boas-vindas-titulo" onClick={() => setLeaving(true)}
      data-leaving={leaving || undefined} className="welcome-screen fixed inset-0 z-[60] flex-col items-center bg-background px-4 text-center">
      <p className="w-bubble relative mt-[max(24px,env(safe-area-inset-top))] rounded-2xl border border-primary bg-card px-6 py-3">
        <span className="block text-3xl font-extrabold text-primary">{hello}</span>
        <span className="block text-muted-foreground">Prazer em ter você aqui.</span>
        <span aria-hidden className="absolute -bottom-2 left-1/2 size-4 -translate-x-1/2 rotate-45 border-r border-b border-primary bg-card" />
      </p>

      <div className="relative mt-4 flex min-h-0 w-full flex-1 justify-center">
        <span aria-hidden className="w-glow absolute inset-x-0 top-1/2 mx-auto aspect-square w-4/5 max-w-80 -translate-y-1/2 rounded-full" />
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} aria-hidden className="w-spark absolute top-1/2 left-1/2 size-2 rounded-full bg-primary opacity-0" style={{ '--a': `${i * 36}deg`, '--i': i } as CSSProperties} />
        ))}
        <img src={figure} alt={fotos.saudacao.alt} width={307} height={480} loading="lazy" fetchPriority="high" className="w-figure relative h-full w-auto max-w-full object-contain" />
      </div>

      <h2 id="boas-vindas-titulo" className="w-title mt-4 text-2xl font-extrabold">Eu sou o {perfil.nome}. <span className="whitespace-nowrap">Seja bem-vindo!</span></h2>
      {festive && (
        <p className="w-title mt-2 flex flex-col items-center gap-1 text-lg leading-snug font-bold text-primary">
          <Gift aria-hidden className="size-5 shrink-0" />
          <span className="text-balance">Feliz Natal e um próspero Ano Novo!</span>
        </p>
      )}
      <Button ref={button} size="lg" className="w-enter shine mt-4 mb-[max(24px,env(safe-area-inset-bottom))] max-w-sm">
        Entrar<ArrowRight aria-hidden />
      </Button>
    </div>
  )
}
