import { useId, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'

import { useDialogFocusTrap } from '@/features/admin/hooks/useDialogFocusTrap'
import type { AdminUserRow } from '@/features/admin/api/adminUsersApi'
import {
  ACCOUNT_STATUS_OPTIONS,
  accountStatusKey,
} from '@/features/admin/utils/userDisplay'
import { formatError } from '@/shared/lib/api-client'
import { UserStatusBadge } from './UserStatusDisplay'

export function UserStatusModal({
  user,
  onClose,
  onConfirm,
}: {
  user: AdminUserRow
  onClose: () => void
  onConfirm: (nextStatus: string) => Promise<void>
}) {
  const [selected, setSelected] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const errorId = useId()
  const groupName = useId()

  const handleClose = () => {
    if (!submitting) onClose()
  }

  const panelRef = useDialogFocusTrap<HTMLDivElement>({
    active: true,
    onClose: handleClose,
    disabled: submitting,
  })

  const currentKind = accountStatusKey(user.accountStatus)
  const options = ACCOUNT_STATUS_OPTIONS.filter((option) => option.value !== currentKind)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selected) {
      setError('Pilih status baru terlebih dahulu.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await onConfirm(selected)
      onClose()
    } catch (submitError) {
      setError(formatError(submitError))
      setSubmitting(false)
    }
  }

  return createPortal(
    <div className="admu-portal admu-modal-layer">
      <div className="admu-scrim admu-scrim--modal" onClick={handleClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admu-status-title"
        aria-describedby={error ? `${errorId} admu-status-description` : 'admu-status-description'}
        tabIndex={-1}
        className="admu-modal admin-dialog"
      >
        <form onSubmit={handleSubmit} noValidate>
          <header className="admu-modal__head">
            <h2 id="admu-status-title" className="admu-modal__title">
              Ubah status akun
            </h2>
            <p id="admu-status-description" className="admu-modal__text">
              Pilih status baru untuk <strong>{user.name}</strong>. Status saat ini{' '}
              <UserStatusBadge status={user.accountStatus} />
            </p>
          </header>

          <div className="admu-modal__body">
            <fieldset className="admu-radio-group">
              <legend className="admu-field__label">Status baru</legend>
              {options.map((option) => {
                const optionId = `${groupName}-${option.value}`
                const checked = selected === option.value
                return (
                  <label
                    key={option.value}
                    htmlFor={optionId}
                    className={`admu-radio${checked ? ' is-checked' : ''}`}
                  >
                    <input
                      id={optionId}
                      type="radio"
                      name={groupName}
                      value={option.value}
                      checked={checked}
                      onChange={() => {
                        setSelected(option.value)
                        if (error) setError('')
                      }}
                      disabled={submitting}
                    />
                    <span className="admu-radio__text">
                      <span className="admu-radio__label">{option.label}</span>
                      <span className="admu-radio__desc">{option.description}</span>
                    </span>
                  </label>
                )
              })}
            </fieldset>

            {error && (
              <p id={errorId} className="admu-form-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <footer className="admu-modal__foot">
            <button
              type="button"
              className="admu-btn admu-btn--quiet"
              onClick={handleClose}
              disabled={submitting}
              data-autofocus
            >
              Batal
            </button>
            <button
              type="submit"
              className="admu-btn admu-btn--primary"
              disabled={submitting}
              aria-busy={submitting}
            >
              {submitting ? 'Menyimpan...' : 'Simpan status'}
            </button>
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  )
}
