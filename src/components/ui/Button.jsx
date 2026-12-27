import { forwardRef } from 'react'

const VARIANTS = {
  primary:
    'bg-violet-brand text-white shadow-[var(--shadow-button)] hover:bg-violet-hover active:scale-[0.985]',
  secondary:
    'bg-white text-ink border border-sand/90 shadow-[var(--shadow-soft)] hover:bg-lavender-soft/60 hover:border-violet-brand/25',
  soft:
    'bg-lavender-soft text-violet-brand hover:bg-[#e4d9fb]',
  ghost:
    'bg-transparent text-ink-muted hover:bg-cream-deep/70 hover:text-ink',
  icon:
    'bg-white/90 text-ink-muted border border-sand/70 shadow-sm hover:bg-white hover:text-ink',
}

const SIZES = {
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-full',
  md: 'h-11 px-5 text-sm gap-2 rounded-full',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-full',
  icon: 'h-10 w-10 rounded-full justify-center p-0',
}

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    className = '',
    type = 'button',
    children,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-200 disabled:opacity-55 disabled:pointer-events-none select-none ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
})

export default Button
