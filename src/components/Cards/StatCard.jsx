import { motion } from 'framer-motion'
import { useCountUp } from '../../hooks/useCountUp'
import { formatNumber } from '../../utils/formatters'

export default function StatCard({ label, value, icon: Icon, gradient, trend, prefix = '' }) {
  const animated = useCountUp(value, 1200)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35 }}
      className="glass relative overflow-hidden rounded-xl2 p-5"
    >
      <div
        className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl ${gradient}`}
      />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-secondary)]">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-[var(--text-primary)]">
            {prefix}
            {formatNumber(animated)}
          </p>
          {trend && (
            <p className={`mt-1 text-xs font-medium ${trend.positive ? 'text-emerald-600' : 'text-rose-500'}`}>
              {trend.positive ? '▲' : '▼'} {trend.label}
            </p>
          )}
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${gradient}`}>
          <Icon size={20} />
        </div>
      </div>
    </motion.div>
  )
}
