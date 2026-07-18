import { Inbox } from 'lucide-react'
import { motion } from 'framer-motion'

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  message = 'Once you add records, they will show up here.',
  action,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-500">
        <Icon size={26} />
      </div>
      <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">{title}</h4>
      <p className="max-w-xs text-sm text-[var(--text-secondary)]">{message}</p>
      {action}
    </motion.div>
  )
}
