export default function StatusBadge({ status, styleMap = {} }) {
  const normalized = (status || 'UNKNOWN').toString().toUpperCase()
  const classes =
    styleMap[normalized] ||
    'bg-slate-200 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300'

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${classes}`}
    >
      {normalized}
    </span>
  )
}
