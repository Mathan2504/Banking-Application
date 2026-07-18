import { useMemo, useState } from 'react'
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { SkeletonTable } from '../Loader/Skeleton'
import EmptyState from '../Common/EmptyState'

export default function DataTable({
  columns,
  data = [],
  loading = false,
  pageSize = 8,
  emptyTitle = 'No records found',
  emptyMessage = 'Try adjusting your search or add a new record.',
  rowKey = 'id',
}) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)

  const sorted = useMemo(() => {
    if (!sortKey) return data
    const copy = [...data]
    copy.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av == null) return 1
      if (bv == null) return -1
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
    return copy
  }, [data, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize)

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  return (
    <div className="glass-panel overflow-hidden rounded-xl2">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-soft)] bg-slate-500/[0.03]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] ${
                    col.sortable ? 'cursor-pointer select-none hover:text-[var(--text-primary)]' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {loading ? (
            <SkeletonTable rows={pageSize} cols={columns.length} />
          ) : (
            <tbody>
              <AnimatePresence initial={false}>
                {paginated.map((row) => (
                  <motion.tr
                    key={row[rowKey] ?? JSON.stringify(row)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b border-[var(--border-soft)] last:border-0 transition hover:bg-primary-500/[0.04]"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3 align-middle text-[var(--text-primary)]">
                        {col.render ? col.render(row) : row[col.key]}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          )}
        </table>
        {!loading && paginated.length === 0 && (
          <EmptyState title={emptyTitle} message={emptyMessage} />
        )}
      </div>

      {!loading && sorted.length > 0 && (
        <div className="flex items-center justify-between border-t border-[var(--border-soft)] px-4 py-3 text-sm text-[var(--text-secondary)]">
          <span>
            Page {page} of {totalPages} · {sorted.length} records
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="rounded-lg border border-[var(--border-soft)] p-1.5 transition hover:bg-slate-500/10 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="rounded-lg border border-[var(--border-soft)] p-1.5 transition hover:bg-slate-500/10 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
