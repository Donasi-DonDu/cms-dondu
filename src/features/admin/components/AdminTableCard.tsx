import type { ReactNode } from 'react'

interface AdminTableCardProps {
  tabs?: ReactNode
  toolbar?: ReactNode
  footerText?: string
  footerRight?: ReactNode
  children: ReactNode
}

/**
 * Kontainer tabel terpadu bergaya clean SaaS (toolbar + tabel + footer dalam satu kartu hairline).
 */
export function AdminTableCard({
  tabs,
  toolbar,
  footerText,
  footerRight,
  children,
}: AdminTableCardProps) {
  return (
    <div className="admin-hairline-card overflow-hidden">
      {tabs && <div className="px-5 pt-2">{tabs}</div>}

      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EBE8] bg-white px-5 py-3.5">
          {toolbar}
        </div>
      )}

      <div className="admin-scroll overflow-x-auto">{children}</div>

      {(footerText || footerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6EBE8] bg-white px-5 py-3 text-[12px] text-[#5A6861]">
          <span>{footerText}</span>
          {footerRight && <div>{footerRight}</div>}
        </div>
      )}
    </div>
  )
}
