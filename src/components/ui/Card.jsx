export default function Card({
  children,
  className = '',
  interactive = false,
  ...props
}) {
  return (
    <div
      className={`rounded-3xl bg-white border border-sand/55 shadow-[var(--shadow-card)] ${
        interactive
          ? 'transition-all duration-250 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)] hover:border-violet-brand/20'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
