import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { StatusBadge } from '@/features/admin/components/StatusBadge'

interface SlideOverDrawerProps {
  isOpen: boolean
  onClose: () => void
  title: string
  subtitle?: string
  status?: string
  onPrev?: () => void
  onNext?: () => void
  hasPrev?: boolean
  hasNext?: boolean
  footer?: ReactNode
  children: ReactNode
}

/**
 * Panel detail geser kanan berdesain tenang (rounded-l-2xl, hairline border)
 * dengan tombol Escape dan navigasi antrean Sebelumnya/Berikutnya.
 */
export function SlideOverDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  status,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  footer,
  children,
}: SlideOverDrawerProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex justify-end" role="presentation">
      <div
        className="absolute inset-0 bg-[#111815]/35"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="admin-elevated-shadow relative z-10 flex h-full w-full max-w-[640px] flex-col border-l border-[#E6EBE8] bg-white sm:rounded-l-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#E6EBE8] px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {status && <StatusBadge status={status} />}
              {subtitle && (
                <span className="admin-tabular text-[12px] text-[#5A6861]">
                  {subtitle}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-[18px] font-semibold leading-snug text-[#111815]">
              {title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {(onPrev || onNext) && (
              <div className="inline-flex items-center rounded-lg border border-[#E6EBE8] bg-[#F8FAF9] text-[12px] font-medium">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  aria-label="Item sebelumnya"
                  className="px-2.5 py-1.5 text-[#111815] hover:bg-white disabled:opacity-35"
                >
                  Prev
                </button>
                <span className="h-4 w-px bg-[#E6EBE8]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  aria-label="Item berikutnya"
                  className="px-2.5 py-1.5 text-[#111815] hover:bg-white disabled:opacity-35"
                >
                  Next
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel detail"
              className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-[#5A6861] hover:bg-[#F2F5F3] hover:text-[#111815]"
            >
              Tutup
            </button>
          </div>
        </header>

        <div className="admin-scroll flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer && (
          <footer className="border-t border-[#E6EBE8] bg-[#F8FAF9] px-6 py-3.5 sm:rounded-bl-2xl">
            {footer}
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  )
}
