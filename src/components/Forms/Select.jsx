import { forwardRef } from 'react'
import { ChevronDown } from 'lucide-react'

const Select = forwardRef(function Select(
  { label, error, options = [], placeholder = 'Select…', className = '', ...props },
  ref
) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text-primary)]">{label}</label>
      )}
      <div className="relative">
        <select
          ref={ref}
          className={`w-full appearance-none rounded-xl border bg-white/70 dark:bg-white/5 px-3.5 py-2.5 text-sm text-[var(--text-primary)] transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none ${
            error ? 'border-rose-400' : 'border-[var(--border-soft)]'
          } ${className}`}
          {...props}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
        />
      </div>
      {error && <span className="text-xs text-rose-500">{error}</span>}
    </div>
  )
})

export default Select
