export default function Footer() {
  return (
    <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[var(--border-soft)] px-6 py-5 text-xs text-[var(--text-secondary)] sm:flex-row">
      <p>© {new Date().getFullYear()} MATHAN Bank Management System. All rights reserved.</p>
      <p>Built with React 19 · Vite · Tailwind CSS</p>
    </footer>
  )
}
