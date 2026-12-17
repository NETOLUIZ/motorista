import { useEffect } from 'react'

const TILT = 6 // graus

/**
 * Faz a tela responder ao dedo/mouse com um ouvinte só para a página toda:
 * [data-spot] recebe um brilho onde foi tocado e [data-tilt] inclina em 3D.
 * Ideia do brilho: "Spotlight Card", https://21st.dev/@jahed/components/spotlight-card
 */
export function useInteractions() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let spot: HTMLElement | null = null
    let tilt: HTMLElement | null = null

    const clear = () => {
      spot?.removeAttribute('data-lit')
      tilt?.style.removeProperty('transform')
      spot = tilt = null
    }

    const move = (e: PointerEvent) => {
      const target = e.target as Element
      const nextSpot = target.closest<HTMLElement>('[data-spot]')
      const nextTilt = target.closest<HTMLElement>('[data-tilt]')
      if (nextSpot !== spot || nextTilt !== tilt) clear()
      spot = nextSpot
      tilt = nextTilt
      if (spot) {
        const r = spot.getBoundingClientRect()
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`)
        spot.style.setProperty('--my', `${e.clientY - r.top}px`)
        spot.setAttribute('data-lit', '')
      }
      if (tilt) {
        const r = tilt.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        tilt.style.transform = `perspective(700px) rotateX(${-y * TILT}deg) rotateY(${x * TILT}deg)`
      }
    }

    const release = (e: PointerEvent) => e.pointerType !== 'mouse' && clear()

    const options = { passive: true }
    document.addEventListener('pointerdown', move, options)
    document.addEventListener('pointermove', move, options)
    document.addEventListener('pointerup', release, options)
    document.addEventListener('pointercancel', clear, options)
    document.documentElement.addEventListener('pointerleave', clear)
    return () => {
      clear()
      document.removeEventListener('pointerdown', move)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', release)
      document.removeEventListener('pointercancel', clear)
      document.documentElement.removeEventListener('pointerleave', clear)
    }
  }, [])
}
