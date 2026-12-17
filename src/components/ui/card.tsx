import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div data-spot className={cn('spot rounded-2xl border border-border bg-card p-4', className)} {...props} />
}
