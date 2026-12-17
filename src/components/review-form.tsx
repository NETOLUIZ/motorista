import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle, Star } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { toast, Toaster } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { ApiError, postReview } from '@/lib/api'
import { cn } from '@/lib/utils'

z.config({ jitless: true }) // a CSP do servidor bloqueia eval

const stars = 'Escolha de 1 a 5 estrelas.'
const schema = z.object({
  rating: z.enum(['1', '2', '3', '4', '5'], { error: stars }), // rádios entregam texto
  name: z.string().trim().min(1, 'Informe seu nome.').max(40, 'Use até 40 caracteres.'),
  comment: z.string().max(300, 'Use até 300 caracteres.'),
  website: z.string(), // honeypot
})
type Values = z.infer<typeof schema>

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1 flex items-center gap-1 text-sm text-destructive">
      <CircleAlert aria-hidden className="size-4 shrink-0" />{message}
    </p>
  )
}

export default function ReviewForm() {
  const { register, handleSubmit, control, reset, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', comment: '', website: '' },
  })
  const rating = Number(useWatch({ control, name: 'rating' }) ?? 0)
  const comment = useWatch({ control, name: 'comment' }) ?? ''

  async function onSubmit(values: Values) {
    try {
      await postReview({ ...values, rating: Number(values.rating) })
      reset()
      toast.success('Obrigado! Sua avaliação vai aparecer após aprovação.')
    } catch (error) {
      const fields = error instanceof ApiError ? Object.entries(error.fields) : []
      fields.forEach(([field, message]) => setError(field as keyof Values, { message }))
      if (!fields.length) setError('root', { message: (error as Error).message })
    }
  }

  return (
    <Card className="mt-6">
      <h3 className="text-lg font-bold">Deixe sua avaliação</h3>
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
        <div>
          <p id="rating-label" className="mb-1 font-medium">Sua nota (obrigatória)</p>
          <div role="radiogroup" aria-labelledby="rating-label" aria-describedby={errors.rating ? 'rating-error' : undefined}
            aria-invalid={!!errors.rating} className="flex justify-between min-[360px]:justify-start min-[360px]:gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg has-focus-visible:outline-2 has-focus-visible:outline-primary">
                <input type="radio" value={n} aria-label={`${n} de 5 estrelas`} className="absolute inset-0 cursor-pointer appearance-none rounded-lg"
                  {...register('rating')} />
                <Star aria-hidden className={cn('pointer-events-none size-8 transition-[scale,color,fill] duration-150', n <= rating ? 'pop scale-110 fill-primary text-primary' : 'text-input')} style={{ animationDelay: `${(n - 1) * 50}ms` }} />
              </label>
            ))}
          </div>
          <FieldError id="rating-error" message={errors.rating?.message} />
        </div>

        <div>
          <label htmlFor="name" className="mb-1 block font-medium">Nome (obrigatório)</label>
          <Input id="name" maxLength={40} autoComplete="given-name" aria-required aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined} {...register('name')} />
          <FieldError id="name-error" message={errors.name?.message} />
        </div>

        <div>
          <label htmlFor="comment" className="mb-1 block font-medium">Comentário (opcional)</label>
          <Textarea id="comment" maxLength={300} aria-invalid={!!errors.comment}
            aria-describedby={errors.comment ? 'comment-error' : 'comment-count'} {...register('comment')} />
          <p id="comment-count" className="text-right text-sm text-muted-foreground">{comment.length}/300</p>
          <FieldError id="comment-error" message={errors.comment?.message} />
        </div>

        <div aria-hidden className="sr-only">
          <label>Não preencha<input type="text" tabIndex={-1} autoComplete="off" {...register('website')} /></label>
        </div>

        <FieldError id="form-error" message={errors.root?.message} />

        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <LoaderCircle aria-hidden className="animate-spin" />}
          {isSubmitting ? 'Enviando…' : 'Enviar avaliação'}
        </Button>
      </form>
      <Toaster position="top-center" toastOptions={{ style: { background: 'var(--card)', color: 'var(--foreground)', borderColor: 'var(--border)' } }} />
    </Card>
  )
}
