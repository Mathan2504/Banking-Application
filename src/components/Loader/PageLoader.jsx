import { motion } from 'framer-motion'
import Spinner from './Spinner'

export default function PageLoader({ label = 'Loading data…' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-3 py-24 text-secondary-600"
    >
      <Spinner size={36} />
      <p className="text-sm text-[var(--text-secondary)]">{label}</p>
    </motion.div>
  )
}
