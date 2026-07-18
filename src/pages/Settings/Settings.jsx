import { motion } from 'framer-motion'
import { Moon, Sun, User, Mail, Shield } from 'lucide-react'
import PageHeader from '../../components/Common/PageHeader'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../utils/formatters'

export default function Settings() {
  const { isDark, toggleTheme } = useTheme()
  const { user } = useAuth()

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your preferences and account details" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-xl2 p-6"
        >
          <h3 className="mb-4 font-display text-base font-semibold text-[var(--text-primary)]">
            Profile
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary text-xl font-semibold text-white">
              {getInitials(user?.name)}
            </div>
            <div>
              <p className="font-medium text-[var(--text-primary)]">{user?.name}</p>
              <p className="text-sm text-[var(--text-secondary)]">{user?.role}</p>
            </div>
          </div>
          <div className="mt-5 space-y-2 text-sm">
            <div className="flex items-center gap-2 rounded-lg bg-slate-500/5 px-3 py-2">
              <User size={15} className="text-primary-500" /> {user?.name}
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-500/5 px-3 py-2">
              <Mail size={15} className="text-primary-500" /> {user?.email}
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-slate-500/5 px-3 py-2">
              <Shield size={15} className="text-primary-500" /> {user?.role}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-panel rounded-xl2 p-6"
        >
          <h3 className="mb-4 font-display text-base font-semibold text-[var(--text-primary)]">
            Appearance
          </h3>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border-soft)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary text-white">
                {isDark ? <Moon size={18} /> : <Sun size={18} />}
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Dark Mode</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Switch between light and dark themes
                </p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className={`relative h-7 w-12 rounded-full transition-colors ${
                isDark ? 'bg-gradient-primary' : 'bg-slate-300'
              }`}
            >
              <motion.span
                className="absolute top-1 h-5 w-5 rounded-full bg-white shadow"
                animate={{ left: isDark ? 26 : 4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
