import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  accent?: boolean
  action?: ReactNode
}

export function StatCard({ label, value, hint, accent = false, action }: StatCardProps) {
  return (
    <div className="admin-card flex flex-col justify-between gap-3 p-5">
      <p className="admin-eyebrow">{label}</p>
      <div>
        <p className={`admin-stat-value ${accent ? 'admin-stat-value--accent' : ''}`}>{value}</p>
        {hint && <p className="mt-1.5 text-[12.5px] leading-snug text-[#616161]">{hint}</p>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}
