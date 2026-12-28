import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

interface ActionReasonModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (reason: string) => void | Promise<void>
  title: string
  description: string
  confirmLabel: string
  tone?: 'primary' | 'danger' | 'warning'
  requireReason?: boolean
  reasonLabel?: string
  reasonPlaceholder?: string
  warningMessage?: string
}

export function ActionReasonModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  tone = 'primary',
  requireReason = true,
  reasonLabel = 'Alasan / Catatan Tindakan',
  reasonPlaceholder = 'Tuliskan alasan spesifik untuk tercatat di log aktivitas...',
  warningMessage,
}: ActionReasonModalProps) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [confirmError, setConfirmError] = useState('')
  const inputId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  const handleClose = () => {
    setReason('')
    setError('')
    setConfirmError('')
    onClose()
  }

  useEffect(() => {
    if (!isOpen) return
    // Simpan pemicu pembuka agar fokus kembali setelah dialog ditutup.
    const opener = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !pending) {
        setReason('')
        setError('')
        setConfirmError('')
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    const frame = requestAnimationFrame(() => dialogRef.current?.focus())
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKey)
      opener?.focus?.()
    }
  }, [isOpen, onClose, pending])

  if (!isOpen) return null

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = reason.trim()
    if (requireReason && trimmed.length < 5) {
      setError('Alasan wajib diisi minimal 5 karakter sebelum melanjutkan.')
      return
    }
    setPending(true)
    setConfirmError('')
    try {
      await onConfirm(trimmed)
      handleClose()
    } catch (err) {
      setConfirmError(
        err instanceof Error ? err.message : 'Tindakan gagal diproses. Silakan coba lagi.',
      )
    } finally {
      setPending(false)
    }
  }

  const confirmClass =
    tone === 'danger'
      ? 'admin-btn admin-btn--danger'
      : tone === 'warning'
        ? 'admin-btn admin-btn--warning'
        : 'admin-btn admin-btn--primary'

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#000000]/40 backdrop-blur-[2px]"
        onClick={() => {
          if (!pending) handleClose()
        }}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="admin-dialog admin-elevated-shadow relative z-10 w-full max-w-[480px] rounded-2xl border border-[#E6E6E6] bg-white p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[18px] font-semibold text-[#000000]">{title}</h3>
          <button
            type="button"
            onClick={() => {
              if (!pending) handleClose()
            }}
            disabled={pending}
            aria-label="Tutup dialog konfirmasi"
            className="rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-[#616161] hover:bg-[#F6F6F6] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Tutup
          </button>
        </div>

        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#616161]">
          {description}
        </p>

        {warningMessage && (
          <div className="mt-4 rounded-xl border border-[#F0B595] bg-[#FFF1E6] px-3.5 py-2.5 text-[13px] font-medium text-[#B54103]">
            {warningMessage}
          </div>
        )}

        {confirmError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-[#F9B5B5] bg-[#FEF1F1] px-3.5 py-2.5 text-[13px] font-medium text-[#B42318]"
          >
            {confirmError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor={inputId} className="admin-field-label">
              {reasonLabel}
              {requireReason && <span className="ml-1 text-[#D92D20]">*</span>}
            </label>
            <textarea
              id={inputId}
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value)
                if (error) setError('')
                if (confirmError) setConfirmError('')
              }}
              placeholder={reasonPlaceholder}
              aria-invalid={Boolean(error)}
              className={`admin-textarea ${error ? 'border-[#D92D20]' : ''}`}
            />
            {error ? (
              <p role="alert" className="admin-field-hint font-medium text-[#B42318]">
                {error}
              </p>
            ) : (
              <p className="admin-field-hint">Tersimpan permanen di Log Aktivitas.</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                if (!pending) handleClose()
              }}
              disabled={pending}
              className="admin-btn admin-btn--quiet"
            >
              Batal
            </button>
            <button type="submit" className={confirmClass} disabled={pending}>
              {pending ? 'Memproses...' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
