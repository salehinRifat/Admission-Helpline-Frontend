import React from 'react'
import { cva } from 'class-variance-authority'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-white hover:bg-primary-600',
        ghost: 'bg-transparent hover:bg-slate-100',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-8 px-3 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, children, ...props }, ref) => {
  return (
    <button ref={ref} className={`${buttonVariants({ variant, size })} ${className || ''}`} {...props}>
      {children}
    </button>
  )
})

Button.displayName = 'Button'
export default Button
