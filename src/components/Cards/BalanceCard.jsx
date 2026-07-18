import { motion } from 'framer-motion'
import { CreditCard, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { formatCurrency } from '../../utils/formatters'

export default function BalanceCard({ account }) {
  const [visible, setVisible] = useState(true)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="relative overflow-hidden rounded-xl3 bg-gradient-primary p-6 text-white shadow-glow"
    >
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="relative flex items-center justify-between">
        <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium tracking-wide">
          ID #{account.id}
        </span>
        <CreditCard size={22} className="opacity-80" />
      </div>
      <div className="relative mt-6">
        <p className="text-xs uppercase tracking-wider text-white/70">Available Balance</p>
        <div className="mt-1 flex items-center gap-2">
          <p className="font-display text-3xl font-bold">
            {visible ? formatCurrency(account.balance) : '••••••'}
          </p>
          <button
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide balance' : 'Show balance'}
            className="text-white/70 transition hover:text-white"
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
      <div className="relative mt-6 flex items-center justify-between text-sm text-white/80">
        <span>A/C No. {account.accountNo}</span>
        <span>MATHAN Bank</span>
      </div>
    </motion.div>
  )
}
