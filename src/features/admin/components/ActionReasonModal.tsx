import { useEffect, useId, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

interface ActionReasonModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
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
  const inputId = useId()

  const handleClose = () => {
    setReason('')
    setError('')
    onClose()
  }

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReason('')
        setError('')
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = reason.trim()
    if (requireReason && trimmed.length < 5) {
      setError('Alasan wajib diisi minimal 5 karakter sebelum melanjutkan.')
      return
    }
    onConfirm(trimmed)
    handleClose()
  }

  const confirmStyle =
    tone === 'danger'
      ? 'bg-[#D92D20] text-white hover:bg-[#B42318]'
      : tone === 'warning'
        ? 'bg-[#E8590C] text-white hover:bg-[#B54103]'
        : 'bg-[#06865D] text-white hover:bg-[#056B4A]'

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#111815]/40 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="admin-elevated-shadow relative z-10 w-full max-w-[480px] rounded-2xl border border-[#E6EBE8] bg-white p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[18px] font-semibold text-[#111815]">{title}</h3>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup dialog konfirmasi"
            className="rounded-lg px-2.5 py-1 text-[12.5px] font-medium text-[#5A6861] hover:bg-[#F2F5F3]"
          >
            Tutup
          </button>
        </div>

        <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5A6861]">
          {description}
        </p>

        {warningMessage && (
          <div className="mt-4 rounded-[10px] border border-[#E8590C]/30 bg-[#FFF1E6] px-3.5 py-2.5 text-[13px] font-medium text-[#B54103]">
            {warningMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label
              htmlFor={inputId}
              className="mb-1.5 block text-[13px] font-medium text-[#111815]"
            >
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
              }}
              placeholder={reasonPlaceholder}
              className={`w-full rounded-[10px] border px-3.5 py-2.5 text-[13.5px] text-[#111815] placeholder:text-[#8C9992] focus:outline-none ${
                error
                  ? 'border-[#D92D20] ring-1 ring-[#D92D20]'
                  : 'border-[#E6EBE8] focus:border-[#06865D]'
              }`}
            />
            {error ? (
              <p className="mt-1 text-[12px] font-medium text-[#D92D20]">{error}</p>
            ) : (
              <p className="mt-1 text-[12px] text-[#5A6861]">
                Tersimpan permanen di Log Aktivitas.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[40px] rounded-[10px] px-4 text-[13.5px] font-medium text-[#5A6861] hover:bg-[#F2F5F3] hover:text-[#111815]"
            >
              Batal
            </button>
            <button
              type="submit"
              className={`min-h-[40px] rounded-[10px] px-5 text-[13.5px] font-semibold ${confirmStyle}`}
            >
              {confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  )
}
