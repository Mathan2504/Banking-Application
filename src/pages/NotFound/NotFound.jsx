import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import Button from '../../components/Forms/Button'

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-primary text-white shadow-glow"
      >
        <Compass size={34} />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6 font-display text-6xl font-extrabold text-[var(--text-primary)]"
      >
        404
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mt-2 max-w-sm text-[var(--text-secondary)]"
      >
        We couldn't find the page you're looking for. It may have been moved or doesn't exist.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-6"
      >
        <Link to="/">
          <Button>Back to Dashboard</Button>
        </Link>
      </motion.div>
    </div>
  )
}
