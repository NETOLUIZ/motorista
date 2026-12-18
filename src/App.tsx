import { Dock } from '@/components/dock'
import { About } from '@/components/about'
import { Banners } from '@/components/banners'
import { Footer } from '@/components/footer'
import { Hero } from '@/components/hero'
import { Reviews } from '@/components/reviews'
import { Welcome } from '@/components/welcome'
import { Works } from '@/components/works'
import { useReviews } from '@/hooks/use-reviews'
import { useInteractions } from '@/lib/interactions'
import { useCallback, useEffect, useState } from 'react'

export function App() {
  const reviews = useReviews()
  useInteractions()
  const [welcome, setWelcome] = useState(true)
  const [blocked, setBlocked] = useState(false)
  const closeWelcome = useCallback(() => { setWelcome(false); setBlocked(false) }, [])

  useEffect(() => {
    if (document.documentElement.classList.contains('welcome')) setBlocked(true)
    else setWelcome(false)
  }, [])

  return (
    <>
    {welcome && <Welcome onClose={closeWelcome} />}
    <div inert={blocked} className="safe-area mx-auto w-full max-w-md pb-24!">
      <div aria-hidden className="progress" />
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-card focus:p-4">
        Pular para o conteúdo
      </a>
      <Hero summary={reviews.summary} failed={reviews.failed && !reviews.summary} />
      <main id="conteudo">
        <About />
        <Works />
        <Banners />
        <Reviews reviews={reviews} />
      </main>
      <Footer />
      <Dock />
    </div>
    </>
  )
}
