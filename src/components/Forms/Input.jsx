import { forwardRef } from 'react'

const Input = forwardRef(function Input(
  { label, error, icon: Icon, className = '', containerClassName = '', ...props },
  ref
) {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label className="text-sm font-medium text-[var(--text-primary)]">{label}</label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
          />
        )}
        <input
          ref={ref}
          className={`w-full rounded-xl border bg-white/70 dark:bg-white/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none ${
            Icon ? 'pl-10' : ''
          } ${error ? 'border-rose-400' : 'border-[var(--border-soft)]'} ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-rose-500">{error}</span>}
    </div>
  )
})

export default Input
