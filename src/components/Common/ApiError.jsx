import { ServerCrash, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import Button from '../Forms/Button'

export default function ApiError({ message = 'Failed to load data from the server.', onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel flex flex-col items-center justify-center gap-3 rounded-xl2 px-6 py-16 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500">
        <ServerCrash size={26} />
      </div>
      <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
        Something went wrong
      </h4>
      <p className="max-w-sm text-sm text-[var(--text-secondary)]">{message}</p>
      {onRetry && (
        <Button variant="outline" icon={RefreshCw} size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </motion.div>
  )
}
