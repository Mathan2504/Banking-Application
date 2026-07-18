import { Eye, Pencil, Trash2 } from 'lucide-react'

export default function RowActions({ onView, onEdit, onDelete }) {
  const btnClass =
    'rounded-lg p-1.5 transition hover:scale-110 active:scale-95'

  return (
    <div className="flex items-center gap-1.5">
      {onView && (
        <button
          onClick={onView}
          aria-label="View details"
          className={`${btnClass} text-primary-600 hover:bg-primary-500/10`}
        >
          <Eye size={16} />
        </button>
      )}
      {onEdit && (
        <button
          onClick={onEdit}
          aria-label="Edit"
          className={`${btnClass} text-secondary-600 hover:bg-secondary-500/10`}
        >
          <Pencil size={16} />
        </button>
      )}
      {onDelete && (
        <button
          onClick={onDelete}
          aria-label="Delete"
          className={`${btnClass} text-rose-500 hover:bg-rose-500/10`}
        >
          <Trash2 size={16} />
        </button>
      )}
    </div>
  )
}
