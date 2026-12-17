import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

/** Propriedades de um link externo; sem URL configurada, o link não navega. */
export const external = (url: string) =>
  url ? { href: url, target: '_blank', rel: 'noopener noreferrer' } : { 'aria-disabled': true, role: 'link', tabIndex: 0 }
