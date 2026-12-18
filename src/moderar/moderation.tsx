import { Check, Inbox, KeyRound, LogOut, RefreshCw, X } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { toast, Toaster } from 'sonner'
import { Stars } from '@/components/stars'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import type { Review } from '@/lib/api'
import { timeAgo } from '@/lib/format'
import { BannersAdmin } from './banners-admin'
import { listPending, moderate, Unauthorized } from './api'
import { PasswordChange } from './password'

// sessionStorage: a senha some ao fechar a aba (o gerenciador de senhas do celular preenche de novo).
const KEY = 'moderacao'
const stored = () => { try { return sessionStorage.getItem(KEY) ?? '' } catch { return '' } }
const store = (token: string) => { try { token ? sessionStorage.setItem(KEY, token) : sessionStorage.removeItem(KEY) } catch { /* navegação privada */ } }

function Login({ error, onSubmit }: { error: string; onSubmit: (token: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const token = String(new FormData(event.currentTarget).get('password') ?? '').trim()
    if (token) onSubmit(token)
  }
  return (
    <Card className="mt-6">
      <form onSubmit={submit} className="space-y-4">
        <input type="text" name="username" autoComplete="username" defaultValue="moderador" hidden readOnly />
        <div>
          <label htmlFor="password" className="mb-1 block font-medium">Senha de moderação</label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required
            aria-invalid={!!error} aria-describedby="password-help" />
          <p id="password-help" className="mt-1 text-sm text-muted-foreground">A senha de moderação (no primeiro acesso, o ADMIN_TOKEN do servidor).</p>
          {error && <p role="alert" className="mt-1 text-sm text-destructive">{error}</p>}
        </div>
        <Button type="submit" size="lg">Entrar</Button>
      </form>
    </Card>
  )
}

function Pending({ review, onDecide }: { review: Review; onDecide: (approved: boolean) => Promise<void> }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function decide(approved: boolean) {
    setBusy(true)
    await onDecide(approved)
    setBusy(false)
  }

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <h2 className="min-w-0 wrap-anywhere font-bold">{review.name}</h2>
        <time dateTime={review.createdAt} className="text-sm text-muted-foreground">{timeAgo(review.createdAt)}</time>
      </div>
      <Stars value={review.rating} />
      <p className="mt-1 wrap-anywhere whitespace-pre-line">
        {review.comment ?? <span className="text-muted-foreground">Sem comentário</span>}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="outline" disabled={busy} onClick={() => (confirming ? decide(false) : setConfirming(true))} onBlur={() => setConfirming(false)}>
          <X aria-hidden />{confirming ? 'Confirmar' : 'Recusar'}
        </Button>
        <Button disabled={busy} onClick={() => decide(true)}>
          <Check aria-hidden />Aprovar
        </Button>
      </div>
    </Card>
  )
}

export function Moderation() {
  const [token, setToken] = useState(stored)
  const [items, setItems] = useState<Review[] | null>(null)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<'avaliacoes' | 'banners'>('avaliacoes')
  const [changing, setChanging] = useState(false)

  const logout = useCallback((message = '') => {
    store('')
    setToken('')
    setItems(null)
    setChanging(false)
    setError(message)
  }, [])

  const load = useCallback(async (current: string) => {
    setError('')
    try {
      const { items } = await listPending(current)
      store(current)
      setItems(items)
    } catch (e) {
      if (e instanceof Unauthorized) logout(e.message)
      else setError((e as Error).message)
    }
  }, [logout])

  useEffect(() => { if (token) load(token) }, [token, load])

  async function decide(id: string, approved: boolean) {
    try {
      await moderate(token, id, approved)
      const rest = items?.filter((r) => r.id !== id) ?? []
      setItems((old) => old?.filter((r) => r.id !== id) ?? null)
      toast.success(approved ? 'Avaliação publicada.' : 'Avaliação recusada.')
      if (!rest.length) load(token) // a lista vem em lotes de 100
    } catch (e) {
      if (e instanceof Unauthorized) logout(e.message)
      else toast.error((e as Error).message)
    }
  }

  return (
    <main className="safe-area mx-auto w-full max-w-md">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold">Moderação</h1>
        <div className="flex gap-2">
          <ThemeToggle />
          {token && (
            <>
              <Button variant="ghost" size="icon" onClick={() => load(token)} aria-label="Atualizar lista"><RefreshCw aria-hidden /></Button>
              <Button variant="ghost" size="icon" onClick={() => setChanging((open) => !open)} aria-label="Trocar senha" aria-expanded={changing}><KeyRound aria-hidden /></Button>
              <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="Sair"><LogOut aria-hidden /></Button>
            </>
          )}
        </div>
      </header>

      {!token && <Login error={error} onSubmit={setToken} />}

      {token && changing && (
        <PasswordChange token={token} onChanged={(next) => { store(next); setToken(next) }} onUnauthorized={logout} onClose={() => setChanging(false)} />
      )}

      {token && (
        <div role="tablist" aria-label="Seções" className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-border p-1">
          {([['avaliacoes', 'Avaliações'], ['banners', 'Banners']] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={'min-h-11 cursor-pointer rounded-lg font-semibold transition-colors ' + (tab === id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {label}
            </button>
          ))}
        </div>
      )}

      {token && tab === 'banners' && <BannersAdmin token={token} onUnauthorized={logout} />}

      {token && tab === 'avaliacoes' && error && (
        <Card role="alert" className="mt-6 text-center">
          <p className="text-muted-foreground">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => load(token)}>Tentar de novo</Button>
        </Card>
      )}

      {token && tab === 'avaliacoes' && !items && !error && <Skeleton className="mt-6 h-40 w-full rounded-2xl" />}

      {token && tab === 'avaliacoes' && items && (
        items.length ? (
          <ul className="mt-6 grid grid-cols-1 gap-2">
            {items.map((r) => <li key={r.id}><Pending review={r} onDecide={(approved) => decide(r.id, approved)} /></li>)}
          </ul>
        ) : (
          <Card className="mt-6 flex flex-col items-center gap-2 py-8 text-center">
            <Inbox aria-hidden className="size-8 text-primary" />
            <p className="font-semibold">Nenhuma avaliação pendente</p>
          </Card>
        )
      )}
      <Toaster position="bottom-center" toastOptions={{ style: { background: 'var(--card)', color: 'var(--foreground)', borderColor: 'var(--border)' } }} />
    </main>
  )
}
