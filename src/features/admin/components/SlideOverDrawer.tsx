import { useEffect, useRef, type ReactNode } from 'react'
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
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!isOpen) return
    // Simpan pemicu pembuka agar fokus kembali setelah panel ditutup.
    const opener = document.activeElement as HTMLElement | null
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKey)
    const frame = requestAnimationFrame(() => panelRef.current?.focus())
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKey)
      opener?.focus?.()
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex justify-end" role="presentation">
      <div
        className="absolute inset-0 bg-[#000000]/35"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="admin-dialog admin-elevated-shadow relative z-10 flex h-full w-full max-w-[640px] flex-col border-l border-[#E6E6E6] bg-white sm:rounded-l-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#E6E6E6] px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {status && <StatusBadge status={status} />}
              {subtitle && (
                <span className="admin-tabular text-[12px] text-[#616161]">
                  {subtitle}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-[18px] font-semibold leading-snug text-[#000000]">
              {title}
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {(onPrev || onNext) && (
              <div className="inline-flex items-center rounded-lg border border-[#E6E6E6] bg-[#FAFAFA] text-[12px] font-medium">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="px-2.5 py-1.5 text-[#000000] hover:bg-white disabled:opacity-35"
                >
                  Sebelumnya
                </button>
                <span className="h-4 w-px bg-[#E6E6E6]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  className="px-2.5 py-1.5 text-[#000000] hover:bg-white disabled:opacity-35"
                >
                  Berikutnya
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel detail"
              className="rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-[#616161] hover:bg-[#F6F6F6] hover:text-[#000000]"
            >
              Tutup
            </button>
          </div>
        </header>

        <div className="admin-scroll flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>

        {footer && (
          <footer className="border-t border-[#E6E6E6] bg-[#FAFAFA] px-6 py-3.5 sm:rounded-bl-2xl">
            {footer}
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  )
}
