import { motion } from 'framer-motion'
import Spinner from '../Loader/Spinner'

const variants = {
  primary:
    'bg-gradient-primary text-white shadow-glow hover:brightness-110 disabled:opacity-60',
  secondary:
    'bg-secondary-500 text-white hover:bg-secondary-600 disabled:opacity-60',
  ghost:
    'bg-transparent border border-[var(--border-soft)] text-[var(--text-primary)] hover:bg-slate-500/5',
  danger:
    'bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-60',
  outline:
    'bg-transparent border-2 border-primary-500 text-primary-600 dark:text-primary-400 hover:bg-primary-500/10',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <motion.button
      whileHover={{ scale: props.disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: props.disabled || loading ? 1 : 0.97 }}
      type={type}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? <Spinner size={16} /> : Icon ? <Icon size={16} /> : null}
      {children}
    </motion.button>
  )
}
