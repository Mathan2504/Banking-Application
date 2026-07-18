export function SkeletonLine({ width = '100%', height = 14, className = '' }) {
  return (
    <div className={`skeleton ${className}`} style={{ width, height }} />
  )
}

export function SkeletonCard() {
  return (
    <div className="glass-panel rounded-xl2 p-5 space-y-3">
      <SkeletonLine width="40%" height={12} />
      <SkeletonLine width="65%" height={28} />
      <SkeletonLine width="50%" height={12} />
    </div>
  )
}

export function SkeletonTableRow({ cols = 5 }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <SkeletonLine height={14} />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonTableRow key={i} cols={cols} />
      ))}
    </tbody>
  )
}
