import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const fieldClass =
  'w-full rounded-xl border border-input bg-background px-4 py-2 text-base text-foreground transition-colors duration-150 focus-visible:border-primary aria-invalid:border-destructive'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(fieldClass, 'min-h-11', className)} {...props} />
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(fieldClass, 'min-h-24 resize-y', className)} {...props} />
}
