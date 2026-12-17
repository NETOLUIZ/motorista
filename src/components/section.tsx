import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Seção com título h2 que aparece uma única vez ao rolar. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const [hidden, setHidden] = useState(false)

  // O HTML chega visível; só esconde (para revelar ao rolar) o que ainda está fora da tela.
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || el.getBoundingClientRect().top < window.innerHeight) return
    setHidden(true)
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && (setHidden(false), io.disconnect()),
      // 0.15; numa seção muito mais alta que a tela essa fração pode nunca ser atingida
      { threshold: Math.min(0.15, (window.innerHeight * 0.5) / Math.max(el.offsetHeight, 1)) },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} id={id} aria-labelledby={`${id}-titulo`} data-visible={!hidden} onFocus={() => setHidden(false)} className="reveal pt-12">
      <h2 id={`${id}-titulo`} className="mb-4 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  )
}
