import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-center text-base font-semibold transition-[color,background-color,border-color,opacity,transform,scale] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 aria-disabled:cursor-default [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        outline: 'border border-input text-foreground hover:border-primary hover:text-primary',
        link: 'justify-start px-0 text-primary hover:underline',
        ghost: 'text-foreground hover:bg-card',
      },
      size: { default: '', lg: 'min-h-13 w-full', icon: 'size-11 p-0' },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

type Props = ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
