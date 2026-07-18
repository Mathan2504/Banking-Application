import { useState } from 'react'
import { Bell, Moon, Sun, Menu, LogOut, Settings as SettingsIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import SearchBar from '../SearchBar/SearchBar'
import { getInitials } from '../../utils/formatters'

export default function Navbar({ onMenuClick }) {
  const { isDark, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const notifications = [
    { id: 1, text: 'New loan application requires approval', time: '5m ago' },
    { id: 2, text: 'Large withdrawal flagged for review', time: '1h ago' },
    { id: 3, text: '3 new accounts opened today', time: '3h ago' },
  ]

  return (
    <header className="glass sticky top-0 z-40 flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-slate-500/10 lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search users, accounts, loans…"
          className="hidden w-72 sm:block"
        />
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="rounded-lg p-2.5 text-[var(--text-secondary)] transition hover:bg-slate-500/10"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? 'moon' : 'sun'}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="block"
            >
              {isDark ? <Moon size={19} /> : <Sun size={19} />}
            </motion.span>
          </AnimatePresence>
        </button>

        <div className="relative">
          <button
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            className="relative rounded-lg p-2.5 text-[var(--text-secondary)] transition hover:bg-slate-500/10"
          >
            <Bell size={19} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="glass absolute right-0 mt-2 w-72 rounded-xl2 p-2"
              >
                <p className="px-2 py-1.5 text-xs font-semibold uppercase text-[var(--text-secondary)]">
                  Notifications
                </p>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg px-2 py-2 text-sm transition hover:bg-slate-500/10"
                  >
                    <p className="text-[var(--text-primary)]">{n.text}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{n.time}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <button
            onClick={() => setProfileOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg p-1 pr-2 transition hover:bg-slate-500/10"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-primary text-sm font-semibold text-white">
              {getInitials(user?.name) || 'U'}
            </div>
            <span className="hidden text-sm font-medium text-[var(--text-primary)] sm:block">
              {user?.name?.split(' ')[0]}
            </span>
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="glass absolute right-0 mt-2 w-52 rounded-xl2 p-2"
              >
                <div className="px-2 py-2">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{user?.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{user?.email}</p>
                </div>
                <hr className="my-1 border-[var(--border-soft)]" />
                <button
                  onClick={() => navigate('/settings')}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-[var(--text-primary)] transition hover:bg-slate-500/10"
                >
                  <SettingsIcon size={15} /> Settings
                </button>
                <button
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-rose-500 transition hover:bg-rose-500/10"
                >
                  <LogOut size={15} /> Logout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
