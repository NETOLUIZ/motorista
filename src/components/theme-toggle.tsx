import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  const [light, setLight] = useState(false)
  useEffect(() => setLight(document.documentElement.classList.contains('light')), [])

  function toggle() {
    const next = !light
    document.documentElement.classList.toggle('light', next)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#FAFAF7' : '#0F0F0F')
    try { localStorage.setItem('tema', next ? 'light' : 'dark') } catch { /* navegação privada */ }
    setLight(next)
  }

  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={light ? 'Usar tema escuro' : 'Usar tema claro'}>
      {light ? <Moon aria-hidden /> : <Sun aria-hidden />}
    </Button>
  )
}
