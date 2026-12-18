import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { changePassword, Unauthorized } from './api'

export const MIN_PASSWORD = 12

export function PasswordChange({ token, onChanged, onUnauthorized, onClose }: {
  token: string
  onChanged: (token: string) => void
  onUnauthorized: (message: string) => void
  onClose: () => void
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('new-password') ?? '').trim()
    if (password.length < MIN_PASSWORD) return setError(`Use ao menos ${MIN_PASSWORD} caracteres.`)
    if (password !== String(form.get('confirm-password') ?? '').trim()) return setError('As duas senhas não são iguais.')
    setBusy(true)
    setError('')
    try {
      await changePassword(token, password)
      onChanged(password)
      toast.success('Senha alterada. Use a nova senha no próximo acesso.')
      onClose()
    } catch (e) {
      if (e instanceof Unauthorized) onUnauthorized(e.message)
      else setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="mt-6">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="font-bold">Trocar senha</h2>
        <input type="text" name="username" autoComplete="username" defaultValue="moderador" hidden readOnly />
        <div>
          <label htmlFor="new-password" className="mb-1 block font-medium">Nova senha</label>
          <Input id="new-password" name="new-password" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD}
            aria-describedby="new-password-help" />
          <p id="new-password-help" className="mt-1 text-sm text-muted-foreground">Mínimo de {MIN_PASSWORD} caracteres.</p>
        </div>
        <div>
          <label htmlFor="confirm-password" className="mb-1 block font-medium">Repita a nova senha</label>
          <Input id="confirm-password" name="confirm-password" type="password" autoComplete="new-password" required aria-invalid={!!error} />
          {error && <p role="alert" className="mt-1 text-sm text-destructive">{error}</p>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={busy}>Salvar</Button>
        </div>
      </form>
    </Card>
  )
}
