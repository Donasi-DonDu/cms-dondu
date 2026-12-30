import { useId, useState } from 'react'
import { Plus, Send } from 'lucide-react'

import {
  listAdminNotifications,
  sendAdminNotification,
  type AdminNotificationRow,
  type SendNotificationInput,
} from '@/features/admin/api/adminNotificationsApi'
import { AdminShell } from '@/features/admin/components/AdminShell'
import {
  AdminListFooter,
  AdminPageHeader,
  AdminPanel,
  AdminSearchInput,
  AdminSkeletonRows,
  AdminTableMessage,
} from '@/features/admin/components/console/AdminConsole'
import { AdminFilterMenu } from '@/features/admin/components/console/AdminFilterMenu'
import { AdminModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import { formatDateTime } from '@/features/admin/utils/formatters'
import { formatError } from '@/shared/lib/api-client'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 10

type TargetFilter = '' | 'user' | 'role' | 'admin' | 'general'
type ReadFilter = '' | 'read' | 'unread'

const TARGET_OPTIONS = [
  { value: '', label: 'Semua target' },
  { value: 'user', label: 'Pengguna tertentu' },
  { value: 'role', label: 'Semua pengguna' },
  { value: 'admin', label: 'Semua admin' },
  { value: 'general', label: 'Umum' },
]

const READ_OPTIONS = [
  { value: '', label: 'Semua status baca' },
  { value: 'read', label: 'Sudah dibaca' },
  { value: 'unread', label: 'Belum dibaca' },
]

function targetCategory(notification: AdminNotificationRow): Exclude<TargetFilter, ''> {
  if (notification.userId) return 'user'
  const role = notification.targetRole?.toLowerCase()
  if (role === 'admin') return 'admin'
  if (role) return 'role'
  return 'general'
}

function targetLabel(notification: AdminNotificationRow): string {
  if (notification.userId) {
    if (notification.userName && notification.userEmail) {
      return `${notification.userName} (${notification.userEmail})`
    }
    if (notification.userName) return notification.userName
    return `Pengguna #${notification.userId}`
  }
  if (notification.targetRole) {
    const role = notification.targetRole.toLowerCase()
    return role === 'admin' ? 'Semua admin' : 'Semua pengguna'
  }
  return 'Umum'
}

function CreateNotificationModal({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: () => void
}) {
  const [targetType, setTargetType] = useState<'role' | 'user'>('role')
  const [targetRole, setTargetRole] = useState('user')
  const [userId, setUserId] = useState('')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const groupName = useId()
  const roleId = useId()
  const userIdField = useId()
  const titleId = useId()
  const messageId = useId()

  const handleSubmit = async () => {
    if (targetType === 'user' && !userId.trim()) {
      setError('ID pengguna tujuan wajib diisi.')
      return
    }
    if (!title.trim()) {
      setError('Judul notifikasi wajib diisi.')
      return
    }
    if (!message.trim()) {
      setError('Isi pesan wajib diisi.')
      return
    }

    const payload: SendNotificationInput = {
      targetType,
      targetRole: targetType === 'role' ? targetRole : undefined,
      userId: targetType === 'user' ? userId : undefined,
      title,
      message,
    }

    setSubmitting(true)
    setError('')
    try {
      await sendAdminNotification(payload)
      onCreated()
    } catch (submitError) {
      setError(formatError(submitError))
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title="Buat notifikasi"
      description="Kirim pengumuman ke seluruh pengguna dengan role tertentu atau ke satu pengguna."
      size="wide"
      onClose={() => {
        if (!submitting) onClose()
      }}
      onSubmit={handleSubmit}
      busy={submitting}
      footer={
        <>
          <button
            type="button"
            className="admu-btn admu-btn--quiet"
            onClick={onClose}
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
            <Send size={15} strokeWidth={1.9} aria-hidden="true" />
            {submitting ? 'Mengirim...' : 'Kirim notifikasi'}
          </button>
        </>
      }
    >
      <fieldset className="admu-radio-group">
        <legend className="admu-field__label">Target penerima</legend>
        <label className={`admu-radio${targetType === 'role' ? ' is-checked' : ''}`}>
          <input
            type="radio"
            name={groupName}
            value="role"
            checked={targetType === 'role'}
            onChange={() => {
              setTargetType('role')
              if (error) setError('')
            }}
            disabled={submitting}
          />
          <span className="admu-radio__text">
            <span className="admu-radio__label">Berdasarkan role</span>
            <span className="admu-radio__desc">
              Semua pengguna dengan role yang dipilih menerima notifikasi.
            </span>
          </span>
        </label>
        <label className={`admu-radio${targetType === 'user' ? ' is-checked' : ''}`}>
          <input
            type="radio"
            name={groupName}
            value="user"
            checked={targetType === 'user'}
            onChange={() => {
              setTargetType('user')
              if (error) setError('')
            }}
            disabled={submitting}
          />
          <span className="admu-radio__text">
            <span className="admu-radio__label">Pengguna tertentu</span>
            <span className="admu-radio__desc">
              Kirim hanya kepada satu pengguna berdasarkan ID pengguna.
            </span>
          </span>
        </label>
      </fieldset>

      {targetType === 'role' ? (
        <div className="admu-field">
          <label htmlFor={roleId} className="admu-field__label">
            Role penerima
          </label>
          <select
            id={roleId}
            className="admu-select"
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
            disabled={submitting}
          >
            <option value="user">Semua pengguna (user)</option>
            <option value="admin">Semua admin</option>
          </select>
        </div>
      ) : (
        <div className="admu-field">
          <label htmlFor={userIdField} className="admu-field__label">
            ID pengguna
          </label>
          <input
            id={userIdField}
            type="text"
            inputMode="numeric"
            className="admu-input"
            value={userId}
            onChange={(event) => {
              setUserId(event.target.value)
              if (error) setError('')
            }}
            placeholder="Contoh: 12"
            disabled={submitting}
          />
          <p className="admu-field__hint">
            Gunakan ID pengguna yang tertera pada halaman Manajemen Pengguna.
          </p>
        </div>
      )}

      <div className="admu-field">
        <label htmlFor={titleId} className="admu-field__label">
          Judul notifikasi
        </label>
        <input
          id={titleId}
          type="text"
          className="admu-input"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value)
            if (error) setError('')
          }}
          placeholder="Contoh: Fitur baru DonDu"
          disabled={submitting}
        />
      </div>

      <div className="admu-field">
        <label htmlFor={messageId} className="admu-field__label">
          Isi pesan
        </label>
        <textarea
          id={messageId}
          className="admu-textarea"
          value={message}
          onChange={(event) => {
            setMessage(event.target.value)
            if (error) setError('')
          }}
          placeholder="Tulis isi pengumuman yang akan diterima pengguna."
          rows={4}
          disabled={submitting}
        />
      </div>

      {error && (
        <p className="admu-form-error" role="alert">
          {error}
        </p>
      )}
    </AdminModal>
  )
}

export default function AdminNotificationsPage() {
  const { pushToast } = useAdminSimulation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [targetFilter, setTargetFilter] = useState<TargetFilter>('')
  const [readFilter, setReadFilter] = useState<ReadFilter>('')
  const [createOpen, setCreateOpen] = useState(false)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-notifications:${page}:${debouncedSearch}`,
    () =>
      listAdminNotifications({
        search: debouncedSearch || undefined,
        page,
        perPage: PER_PAGE,
      }),
  )

  const notifications = data?.items ?? []
  const pagination = data?.pagination ?? null
  const isInitialLoading = status === 'loading' && !data
  const hasSearch = Boolean(search.trim())
  const hasAnyFilter = Boolean(hasSearch || targetFilter || readFilter)

  const searchTerm = search.trim().toLowerCase()
  const filteredNotifications = notifications.filter((notification) => {
    if (searchTerm) {
      const haystack = `${notification.title} ${notification.message}`.toLowerCase()
      if (!haystack.includes(searchTerm)) return false
    }
    if (targetFilter && targetCategory(notification) !== targetFilter) return false
    if (readFilter === 'read' && !notification.readAt) return false
    if (readFilter === 'unread' && notification.readAt) return false
    return true
  })

  const resetFilters = () => {
    setSearch('')
    setTargetFilter('')
    setReadFilter('')
    setPage(1)
  }

  return (
    <AdminShell title="Notifikasi" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="Notifikasi"
          description="Pantau notifikasi sistem dan kirim pengumuman kepada pengguna DonDu."
          actions={
            <button
              type="button"
              className="admu-btn admu-btn--primary"
              onClick={() => setCreateOpen(true)}
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              Buat notifikasi
            </button>
          }
        />

        <AdminPanel busy={isLoading} progress={status === 'loading' && Boolean(data)}>
          <div className="admu-toolbar">
            <AdminSearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Cari judul atau isi notifikasi"
              label="Cari notifikasi"
            />
            <AdminFilterMenu
              panelLabel="Filter daftar notifikasi"
              fields={[
                {
                  id: 'target',
                  label: 'Target penerima',
                  value: targetFilter,
                  options: TARGET_OPTIONS,
                  onChange: (value) => {
                    setTargetFilter(value as TargetFilter)
                    setPage(1)
                  },
                },
                {
                  id: 'read',
                  label: 'Status baca',
                  value: readFilter,
                  options: READ_OPTIONS,
                  onChange: (value) => {
                    setReadFilter(value as ReadFilter)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid">
              <caption className="sr-only">Daftar notifikasi sistem DonDu</caption>
              <thead>
                <tr>
                  <th scope="col">Notifikasi</th>
                  <th scope="col">Target penerima</th>
                  <th scope="col">Waktu pengiriman</th>
                </tr>
              </thead>
              <tbody>
                {isInitialLoading && <AdminSkeletonRows columns={3} />}

                {status === 'error' && (
                  <AdminTableMessage
                    colSpan={3}
                    tone="error"
                    title="Notifikasi belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && filteredNotifications.length === 0 && (
                  <AdminTableMessage
                    colSpan={3}
                    title={
                      hasAnyFilter
                        ? 'Tidak ada notifikasi yang cocok'
                        : 'Belum ada notifikasi'
                    }
                    text={
                      hasAnyFilter
                        ? 'Coba kata kunci lain atau ubah filter target dan status baca.'
                        : 'Notifikasi sistem dan pengumuman yang dikirim admin akan tampil di halaman ini.'
                    }
                    action={
                      hasAnyFilter ? (
                        <button
                          type="button"
                          className="admu-btn admu-btn--quiet"
                          onClick={resetFilters}
                        >
                          Atur ulang filter
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="admu-btn admu-btn--quiet"
                          onClick={() => setCreateOpen(true)}
                        >
                          Buat notifikasi pertama
                        </button>
                      )
                    }
                  />
                )}

                {status === 'success' &&
                  filteredNotifications.map((notification) => (
                    <tr key={notification.id}>
                      <td className="admu-cell">
                        <div className="admu-cell-stack">
                          <p className="admu-cell-title">{notification.title}</p>
                          <p
                            className="admu-cell-sub admu-clamp"
                            title={notification.message}
                          >
                            {notification.message}
                          </p>
                        </div>
                      </td>
                      <td className="admu-cell">
                        <span className="admu-cell-sub">{targetLabel(notification)}</span>
                      </td>
                      <td className="admu-cell admu-nowrap">
                        <div className="admu-cell-stack">
                          <span>{formatDateTime(notification.createdAt)}</span>
                          <span className="admu-cell-sub">
                            {notification.readAt ? 'Sudah dibaca' : 'Belum dibaca'}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <AdminListFooter
            pagination={pagination}
            itemCount={filteredNotifications.length}
            itemLabel="notifikasi"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi daftar notifikasi"
          />
        </AdminPanel>
      </div>

      {createOpen && (
        <CreateNotificationModal
          onClose={() => setCreateOpen(false)}
          onCreated={() => {
            pushToast('success', 'Notifikasi berhasil dikirim.')
            setCreateOpen(false)
            setPage(1)
            reload()
          }}
        />
      )}
    </AdminShell>
  )
}
