import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

import { getAdminUserDetail, type AdminUserRow } from '@/features/admin/api/adminUsersApi'
import { useDialogFocusTrap } from '@/features/admin/hooks/useDialogFocusTrap'
import { formatError } from '@/shared/lib/api-client'
import { getInitials } from '@/features/admin/utils/formatters'
import {
  formatCount,
  formatUserDate,
  getRoleLabel,
} from '@/features/admin/utils/userDisplay'
import { UserStatusBadge, UserVerification } from './UserStatusDisplay'

type LoadState = 'loading' | 'success' | 'error'

export function UserDetailDrawer({
  userId,
  summary,
  refreshKey,
  suspended,
  onClose,
  onChangeStatus,
}: {
  userId: string
  summary: AdminUserRow | null
  refreshKey: number
  suspended: boolean
  onClose: () => void
  onChangeStatus: (user: AdminUserRow) => void
}) {
  const [user, setUser] = useState<AdminUserRow | null>(null)
  const [state, setState] = useState<LoadState>('loading')
  const [error, setError] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  const panelRef = useDialogFocusTrap<HTMLElement>({
    active: true,
    onClose,
    disabled: suspended,
  })

  useEffect(() => {
    let active = true

    getAdminUserDetail(userId)
      .then((result) => {
        if (!active) return
        setUser(result)
        setError('')
        setState('success')
      })
      .catch((loadError: unknown) => {
        if (!active) return
        setError(formatError(loadError))
        setState('error')
      })

    return () => {
      active = false
    }
  }, [userId, refreshKey, retryKey])

  const retry = () => {
    setState('loading')
    setError('')
    setRetryKey((value) => value + 1)
  }

  const displayUser = user ?? summary
  const name = displayUser?.name ?? 'Detail pengguna'

  return createPortal(
    <div className="admu-portal">
      <div className="admu-scrim" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admu-detail-title"
        tabIndex={-1}
        data-autofocus
        className="admu-drawer admin-dialog"
      >
        <header className="admu-drawer__head">
          <div className="admu-drawer__heading">
            <p className="admu-eyebrow">Detail pengguna</p>
            <h2 id="admu-detail-title" className="admu-drawer__title">
              {name}
            </h2>
            <p className="admu-drawer__meta">ID pengguna: {userId}</p>
          </div>
          <button
            type="button"
            className="admu-icon-btn"
            onClick={onClose}
            aria-label="Tutup detail pengguna"
          >
            <X size={17} strokeWidth={1.9} aria-hidden="true" />
          </button>
        </header>

        <div className="admu-drawer__body">
          {state === 'loading' && !user && (
            <div className="admu-detail-skeleton" role="status" aria-live="polite">
              <span className="sr-only">Memuat detail pengguna</span>
              <div className="admu-detail-skeleton__person">
                <span className="admu-skeleton admu-skeleton--avatar" />
                <div className="admu-detail-skeleton__lines">
                  <span className="admu-skeleton admu-skeleton--line admu-skeleton--w60" />
                  <span className="admu-skeleton admu-skeleton--line admu-skeleton--w40" />
                </div>
              </div>
              <span className="admu-skeleton admu-skeleton--line admu-skeleton--w30" />
              <div className="admu-detail-skeleton__grid">
                {[0, 1, 2, 3].map((item) => (
                  <div key={item} className="admu-detail-skeleton__cell">
                    <span className="admu-skeleton admu-skeleton--line admu-skeleton--w40" />
                    <span className="admu-skeleton admu-skeleton--line admu-skeleton--w70" />
                  </div>
                ))}
              </div>
              <span className="admu-skeleton admu-skeleton--line admu-skeleton--w30" />
              <div className="admu-detail-skeleton__grid">
                {[0, 1].map((item) => (
                  <div key={item} className="admu-detail-skeleton__cell">
                    <span className="admu-skeleton admu-skeleton--line admu-skeleton--w40" />
                    <span className="admu-skeleton admu-skeleton--line admu-skeleton--w50" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {state === 'error' && !user && (
            <div className="admu-state admu-state--compact" role="alert">
              <h3 className="admu-state__title">Detail pengguna belum bisa dimuat</h3>
              <p className="admu-state__text">{error}</p>
              <button type="button" className="admu-btn admu-btn--quiet" onClick={retry}>
                Coba lagi
              </button>
            </div>
          )}

          {state === 'error' && user && (
            <div className="admu-inline-alert" role="alert">
              <span>Data terbaru belum bisa dimuat. {error}</span>
              <button type="button" className="admu-text-btn" onClick={retry}>
                Coba lagi
              </button>
            </div>
          )}

          {user && (
            <>
              <div className="admu-drawer__identity">
                <span className="admu-avatar admu-avatar--lg" aria-hidden="true">
                  {getInitials(user.name)}
                </span>
                <div className="admu-drawer__identity-text">
                  <p className="admu-drawer__email">{user.email || 'Email belum tersedia'}</p>
                  <div className="admu-drawer__badges">
                    <UserStatusBadge status={user.accountStatus} />
                    <UserVerification role={user.role} fundraiserStatus={user.fundraiserStatus} />
                  </div>
                </div>
              </div>

              <section className="admu-detail-section" aria-labelledby="admu-info-title">
                <h3 id="admu-info-title" className="admu-detail-section__title">
                  Informasi akun
                </h3>
                <dl className="admu-detail-grid">
                  <div className="admu-detail-item">
                    <dt>Email</dt>
                    <dd className="admu-break">{user.email || '-'}</dd>
                  </div>
                  <div className="admu-detail-item">
                    <dt>Telepon</dt>
                    <dd className="admu-tabular">{user.phone || '-'}</dd>
                  </div>
                  <div className="admu-detail-item">
                    <dt>Role</dt>
                    <dd>{getRoleLabel(user.role)}</dd>
                  </div>
                  <div className="admu-detail-item">
                    <dt>Tanggal bergabung</dt>
                    <dd>{formatUserDate(user.joinedAt)}</dd>
                  </div>
                </dl>
              </section>

              <section className="admu-detail-section" aria-labelledby="admu-activity-title">
                <h3 id="admu-activity-title" className="admu-detail-section__title">
                  Aktivitas
                </h3>
                <dl className="admu-detail-grid">
                  <div className="admu-detail-item">
                    <dt>Jumlah campaign</dt>
                    <dd className="admu-tabular">{formatCount(user.campaignsCount)}</dd>
                  </div>
                  <div className="admu-detail-item">
                    <dt>Jumlah donasi</dt>
                    <dd className="admu-tabular">{formatCount(user.donationsCount)}</dd>
                  </div>
                </dl>
              </section>
            </>
          )}
        </div>

        {state === 'success' && user && (
          <footer className="admu-drawer__foot">
            <p className="admu-drawer__note">
              Perubahan status akun akan tercatat di log aktivitas admin.
            </p>
            <button
              type="button"
              className="admu-btn admu-btn--primary"
              onClick={() => onChangeStatus(user)}
            >
              Ubah status akun
            </button>
          </footer>
        )}
      </aside>
    </div>,
    document.body,
  )
}
