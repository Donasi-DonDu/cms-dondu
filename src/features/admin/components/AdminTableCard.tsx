import type { ReactNode } from 'react'

interface AdminTableCardProps {
  tabs?: ReactNode
  toolbar?: ReactNode
  footerText?: string
  footerRight?: ReactNode
  children: ReactNode
}

/**
 * Kontainer tabel terpadu: tab, toolbar, tabel, dan footer dalam satu kartu putih.
 * Batas antar bagian memakai garis tipis #F0F0F0 agar mata fokus ke baris data.
 */
export function AdminTableCard({
  tabs,
  toolbar,
  footerText,
  footerRight,
  children,
}: AdminTableCardProps) {
  return (
    <div className="admin-card overflow-hidden">
      {tabs && <div className="px-5 pt-1">{tabs}</div>}

      {toolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0F0F0] bg-white px-5 py-3.5">
          {toolbar}
        </div>
      )}

      <div className="admin-scroll overflow-x-auto">{children}</div>

      {(footerText || footerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0F0F0] bg-[#FAFAFA] px-5 py-3 text-[12.5px] text-[#616161]">
          <span>{footerText}</span>
          {footerRight}
        </div>
      )}
    </div>
  )
}
