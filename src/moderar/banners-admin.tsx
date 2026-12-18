import { ImagePlus, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { Banner } from '@/lib/api'
import { addBanner, listBanners, removeBanner, Unauthorized } from './api'

export function BannersAdmin({ token, onUnauthorized }: { token: string; onUnauthorized: (message: string) => void }) {
  const [items, setItems] = useState<Banner[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState('')
  const [preview, setPreview] = useState('')
  const form = useRef<HTMLFormElement>(null)

  const load = useCallback(() => listBanners().then(setItems).catch((e) => toast.error(e.message)), [])
  useEffect(() => { load() }, [load])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const fail = (e: unknown) => (e instanceof Unauthorized ? onUnauthorized(e.message) : toast.error((e as Error).message))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const file = data.get('image') as File
    if (!file?.size) return toast.error('Escolha uma imagem.')
    setBusy(true)
    try {
      await addBanner(token, file, String(data.get('name') ?? '').trim(), String(data.get('url') ?? '').trim())
      toast.success('Banner publicado.')
      form.current?.reset()
      setPreview('')
      await load()
    } catch (e) { fail(e) }
    setBusy(false)
  }

  async function remove(id: string) {
    setBusy(true)
    try {
      await removeBanner(token, id)
      setItems((old) => old?.filter((b) => b.id !== id) ?? null)
      toast.success('Banner removido.')
    } catch (e) { fail(e) }
    setConfirming('')
    setBusy(false)
  }

  return (
    <div className="mt-6 space-y-6">
      <Card>
        <form ref={form} onSubmit={submit} className="space-y-4">
          <h2 className="text-lg font-bold">Adicionar banner</h2>
          <div>
            <label htmlFor="banner-name" className="mb-1 block font-medium">Nome do negócio</label>
            <Input id="banner-name" name="name" required maxLength={60} placeholder="Ex.: Padaria do Zé" />
          </div>
          <div>
            <label htmlFor="banner-url" className="mb-1 block font-medium">Link (opcional)</label>
            <Input id="banner-url" name="url" type="url" maxLength={300} placeholder="https://instagram.com/negocio" />
          </div>
          <div>
            <label htmlFor="banner-image" className="mb-1 block font-medium">Imagem do banner</label>
            <Input id="banner-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" required
              onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : '')} />
            <p className="mt-1 text-sm text-muted-foreground">Ideal: 1280 × 720 px (16:9), até 6 MB. Eu ajusto o tamanho sozinho.</p>
            {preview && <img src={preview} alt="Prévia do banner" className="mt-2 aspect-video w-full rounded-xl border border-border object-cover" />}
          </div>
          <Button type="submit" size="lg" disabled={busy}><ImagePlus aria-hidden />{busy ? 'Enviando…' : 'Publicar banner'}</Button>
        </form>
      </Card>

      <section aria-labelledby="banners-titulo">
        <h2 id="banners-titulo" className="mb-2 text-lg font-bold">No carrossel {items && `(${items.length})`}</h2>
        {items && !items.length && <Card className="text-center text-muted-foreground">Nenhum banner ainda.</Card>}
        <ul className="grid grid-cols-1 gap-2">
          {items?.map((b) => (
            <li key={b.id}>
              <Card className="space-y-2">
                <img src={`/api/banners/${b.id}/image`} alt={b.name} loading="lazy" className="aspect-video w-full rounded-xl object-cover" />
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{b.name}</p>
                    {b.url && <p className="truncate text-sm text-muted-foreground">{b.url}</p>}
                  </div>
                  <Button variant="outline" disabled={busy} onClick={() => (confirming === b.id ? remove(b.id) : setConfirming(b.id))} onBlur={() => setConfirming('')}>
                    <Trash2 aria-hidden />{confirming === b.id ? 'Confirmar' : 'Apagar'}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
