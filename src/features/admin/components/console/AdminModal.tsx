import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

import { useDialogFocusTrap } from '@/features/admin/hooks/useDialogFocusTrap'
import { formatError } from '@/shared/lib/api-client'

export function AdminModal({
  title,
  description,
  size = 'md',
  onClose,
  onSubmit,
  busy = false,
  children,
  footer,
  footerBetween = false,
}: {
  title: string
  description?: ReactNode
  size?: 'compact' | 'md' | 'wide'
  onClose: () => void
  onSubmit?: () => void | Promise<void>
  busy?: boolean
  children: ReactNode
  footer: ReactNode
  footerBetween?: boolean
}) {
  const titleId = useId()
  const panelRef = useDialogFocusTrap<HTMLDivElement>({
    active: true,
    onClose,
    disabled: busy,
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    void onSubmit?.()
  }

  const sizeClass =
    size === 'wide' ? ' admu-modal--wide' : size === 'compact' ? ' admu-modal--compact' : ''

  return createPortal(
    <div className="admu-portal admu-modal-layer">
      <div
        className="admu-scrim admu-scrim--modal"
        onClick={() => {
          if (!busy) onClose()
        }}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`admu-modal admin-dialog${sizeClass}`}
      >
        <form onSubmit={handleSubmit} noValidate>
          <header className="admu-modal__head">
            <h2 id={titleId} className="admu-modal__title">
              {title}
            </h2>
            {description && <p className="admu-modal__text">{description}</p>}
          </header>
          <div className="admu-modal__body">{children}</div>
          <footer
            className={`admu-modal__foot${footerBetween ? ' admu-modal__foot--between' : ''}`}
          >
            {footer}
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  )
}

export function AdminReasonModal({
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  tone = 'primary',
  requireReason = true,
  reasonLabel,
  placeholder,
  initialReason = '',
  onConfirm,
  onClose,
  children,
}: {
  title: string
  description?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  tone?: 'primary' | 'danger'
  requireReason?: boolean
  reasonLabel?: string
  placeholder?: string
  initialReason?: string
  onConfirm: (reason: string) => Promise<void> | void
  onClose: () => void
  children?: ReactNode
}) {
  const [reason, setReason] = useState(initialReason)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const fieldId = useId()

  const handleClose = () => {
    if (!submitting) onClose()
  }

  const handleSubmit = async () => {
    const trimmed = reason.trim()
    if (requireReason && !trimmed) {
      setError(`${reasonLabel ?? 'Alasan'} wajib diisi.`)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onConfirm(trimmed)
      onClose()
    } catch (submitError) {
      setError(formatError(submitError))
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={title}
      description={description}
      onClose={handleClose}
      onSubmit={handleSubmit}
      busy={submitting}
      footer={
        <>
          <button
            type="button"
            className="admu-btn admu-btn--quiet"
            onClick={handleClose}
            disabled={submitting}
            data-autofocus
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className={`admu-btn ${tone === 'danger' ? 'admu-btn--danger-solid' : 'admu-btn--primary'}`}
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? 'Memproses...' : confirmLabel}
          </button>
        </>
      }
    >
      {children}
      {requireReason && (
        <div className="admu-field">
          <label htmlFor={fieldId} className="admu-field__label">
            {reasonLabel ?? 'Alasan'}
          </label>
          <textarea
            id={fieldId}
            className="admu-textarea"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
              if (error) setError('')
            }}
            placeholder={placeholder}
            disabled={submitting}
            aria-invalid={error ? 'true' : undefined}
            rows={4}
          />
        </div>
      )}
      {error && (
        <p className="admu-form-error" role="alert">
          {error}
        </p>
      )}
    </AdminModal>
  )
}

export function AdminDrawer({
  title,
  eyebrow,
  meta,
  badges,
  onClose,
  children,
  footer,
  wide = false,
  suspended = false,
}: {
  title: string
  eyebrow: string
  meta?: string
  badges?: ReactNode
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
  suspended?: boolean
}) {
  const titleId = useId()
  const panelRef = useDialogFocusTrap<HTMLDivElement>({
    active: !suspended,
    onClose,
    disabled: false,
  })

  return createPortal(
    <div className="admu-portal">
      <div className="admu-scrim" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        data-autofocus
        className={`admu-drawer admin-dialog${wide ? ' admu-drawer--wide' : ''}`}
      >
        <DrawerContent
          title={title}
          eyebrow={eyebrow}
          meta={meta}
          badges={badges}
          onClose={onClose}
          titleId={titleId}
          footer={footer}
        >
          {children}
        </DrawerContent>
      </aside>
    </div>,
    document.body,
  )
}

function DrawerContent({
  title,
  eyebrow,
  meta,
  badges,
  onClose,
  titleId,
  footer,
  children,
}: {
  title: string
  eyebrow: string
  meta?: string
  badges?: ReactNode
  onClose: () => void
  titleId: string
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <header className="admu-drawer__head">
        <div className="admu-drawer__heading">
          <p className="admu-eyebrow">{eyebrow}</p>
          <h2 id={titleId} className="admu-drawer__title">
            {title}
          </h2>
          {meta && <p className="admu-drawer__meta">{meta}</p>}
          {badges && <div className="admu-drawer__badges">{badges}</div>}
        </div>
        <button
          type="button"
          className="admu-icon-btn"
          onClick={onClose}
          aria-label="Tutup detail"
        >
          <X size={17} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </header>
      <div className="admu-drawer__body">{children}</div>
      {footer && <footer className="admu-drawer__foot">{footer}</footer>}
    </>
  )
}
