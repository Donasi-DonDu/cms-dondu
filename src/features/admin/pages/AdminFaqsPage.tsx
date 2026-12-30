import { useId, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import {
  createAdminFaq,
  deleteAdminFaq,
  listAdminFaqs,
  updateAdminFaq,
  type AdminFaq,
} from '@/features/admin/api/adminFaqsApi'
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
import { AdminModal, AdminReasonModal } from '@/features/admin/components/console/AdminModal'
import { useAdminSimulation } from '@/features/admin/data/adminSimulationStore'
import { useAdminQuery } from '@/features/admin/hooks/useAdminQuery'
import { useDebouncedValue } from '@/features/admin/hooks/useDebouncedValue'
import { formatDateShort } from '@/features/admin/utils/formatters'
import { formatError } from '@/shared/lib/api-client'
import '@/features/admin/styles/admin-pages.css'

const PER_PAGE = 50

type SearchScope = '' | 'question' | 'answer'

const SEARCH_SCOPE_OPTIONS = [
  { value: '', label: 'Pertanyaan & jawaban' },
  { value: 'question', label: 'Pertanyaan saja' },
  { value: 'answer', label: 'Jawaban saja' },
]

function FaqFormModal({
  editing,
  onClose,
  onSaved,
}: {
  editing: AdminFaq | null
  onClose: () => void
  onSaved: (message: string) => void
}) {
  const [question, setQuestion] = useState(editing?.question ?? '')
  const [answer, setAnswer] = useState(editing?.answer ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const questionId = useId()
  const answerId = useId()

  const handleSubmit = async () => {
    if (!question.trim()) {
      setError('Pertanyaan wajib diisi.')
      return
    }
    if (!answer.trim()) {
      setError('Jawaban wajib diisi.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      if (editing) {
        await updateAdminFaq(editing.id, { question, answer })
        onSaved('FAQ berhasil diperbarui.')
      } else {
        await createAdminFaq({ question, answer })
        onSaved('FAQ berhasil ditambahkan.')
      }
    } catch (submitError) {
      setError(formatError(submitError))
      setSubmitting(false)
    }
  }

  return (
    <AdminModal
      title={editing ? 'Ubah FAQ' : 'Tambah FAQ'}
      description="Pertanyaan dan jawaban akan tampil pada halaman bantuan publik DonDu."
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
            {submitting ? 'Menyimpan...' : 'Simpan FAQ'}
          </button>
        </>
      }
    >
      <div className="admu-field">
        <label htmlFor={questionId} className="admu-field__label">
          Pertanyaan
        </label>
        <input
          id={questionId}
          type="text"
          className="admu-input"
          value={question}
          onChange={(event) => {
            setQuestion(event.target.value)
            if (error) setError('')
          }}
          placeholder="Contoh: Bagaimana cara berdonasi di DonDu?"
          disabled={submitting}
        />
      </div>

      <div className="admu-field">
        <label htmlFor={answerId} className="admu-field__label">
          Jawaban
        </label>
        <textarea
          id={answerId}
          className="admu-textarea"
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value)
            if (error) setError('')
          }}
          placeholder="Tulis jawaban yang jelas dan mudah dipahami pengguna."
          rows={6}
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

export default function AdminFaqsPage() {
  const { pushToast } = useAdminSimulation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [scope, setScope] = useState<SearchScope>('')
  const [formTarget, setFormTarget] = useState<AdminFaq | null | undefined>(undefined)
  const [deleteTarget, setDeleteTarget] = useState<AdminFaq | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 350)

  const { data, status, error, reload, isLoading } = useAdminQuery(
    `admin-faqs:${page}:${debouncedSearch}`,
    () =>
      listAdminFaqs({
        search: debouncedSearch || undefined,
        page,
        perPage: PER_PAGE,
      }),
  )

  const faqs = data?.items ?? []
  const pagination = data?.pagination ?? null
  const isInitialLoading = status === 'loading' && !data
  const hasSearch = Boolean(search.trim())
  const hasAnyFilter = Boolean(hasSearch || scope)

  const searchTerm = search.trim().toLowerCase()
  const filteredFaqs =
    !scope || !searchTerm
      ? faqs
      : faqs.filter((faq) =>
          scope === 'question'
            ? faq.question.toLowerCase().includes(searchTerm)
            : faq.answer.toLowerCase().includes(searchTerm),
        )

  const resetFilters = () => {
    setSearch('')
    setScope('')
    setPage(1)
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteAdminFaq(deleteTarget.id)
    pushToast('success', 'FAQ berhasil dihapus.')
    reload()
  }

  return (
    <AdminShell title="FAQ" showDataNotice={false}>
      <div className="admu">
        <AdminPageHeader
          title="FAQ"
          description="Kelola pertanyaan yang sering diajukan dan jawabannya untuk halaman bantuan DonDu."
          actions={
            <button
              type="button"
              className="admu-btn admu-btn--primary"
              onClick={() => setFormTarget(null)}
            >
              <Plus size={15} strokeWidth={2} aria-hidden="true" />
              Tambah FAQ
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
              placeholder="Cari pertanyaan atau jawaban"
              label="Cari FAQ"
            />
            <AdminFilterMenu
              panelLabel="Filter lingkup pencarian FAQ"
              fields={[
                {
                  id: 'scope',
                  label: 'Cari di',
                  value: scope,
                  options: SEARCH_SCOPE_OPTIONS,
                  onChange: (value) => {
                    setScope(value as SearchScope)
                    setPage(1)
                  },
                },
              ]}
            />
          </div>

          <div className="admu-table-wrap">
            <table className="admu-table admu-table--fluid">
              <caption className="sr-only">Daftar FAQ DonDu</caption>
              <thead>
                <tr>
                  <th scope="col">Pertanyaan &amp; jawaban</th>
                  <th scope="col">Dibuat</th>
                  <th scope="col" className="admu-col-actions">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {isInitialLoading && <AdminSkeletonRows columns={3} />}

                {status === 'error' && (
                  <AdminTableMessage
                    colSpan={3}
                    tone="error"
                    title="FAQ belum bisa dimuat"
                    text={error}
                    onRetry={reload}
                  />
                )}

                {status === 'success' && filteredFaqs.length === 0 && (
                  <AdminTableMessage
                    colSpan={3}
                    title={hasAnyFilter ? 'Tidak ada FAQ yang cocok' : 'Belum ada FAQ'}
                    text={
                      hasAnyFilter
                        ? 'Coba kata kunci lain atau ubah lingkup pencarian FAQ.'
                        : 'Tambahkan pertanyaan dan jawaban agar pengguna mudah menemukan informasi.'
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
                          onClick={() => setFormTarget(null)}
                        >
                          Tambah FAQ pertama
                        </button>
                      )
                    }
                  />
                )}

                {status === 'success' &&
                  filteredFaqs.map((faq) => (
                    <tr key={faq.id}>
                      <td className="admu-cell">
                        <div className="admu-cell-stack">
                          <p className="admu-cell-title">{faq.question}</p>
                          <p className="admu-cell-sub admu-clamp" title={faq.answer}>
                            {faq.answer}
                          </p>
                        </div>
                      </td>
                      <td className="admu-cell admu-nowrap">
                        {formatDateShort(faq.createdAt)}
                      </td>
                      <td className="admu-cell admu-col-actions">
                        <div className="admu-actions">
                          <button
                            type="button"
                            className="admu-icon-btn"
                            onClick={() => setFormTarget(faq)}
                            aria-label={`Ubah FAQ ${faq.question}`}
                            title="Ubah FAQ"
                          >
                            <Pencil size={15} strokeWidth={1.9} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="admu-icon-btn"
                            onClick={() => setDeleteTarget(faq)}
                            aria-label={`Hapus FAQ ${faq.question}`}
                            title="Hapus FAQ"
                          >
                            <Trash2 size={15} strokeWidth={1.9} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <AdminListFooter
            pagination={pagination}
            itemCount={filteredFaqs.length}
            itemLabel="FAQ"
            loading={isInitialLoading}
            onPageChange={setPage}
            paginationLabel="Paginasi daftar FAQ"
          />
        </AdminPanel>
      </div>

      {formTarget !== undefined && (
        <FaqFormModal
          key={formTarget?.id ?? 'new'}
          editing={formTarget}
          onClose={() => setFormTarget(undefined)}
          onSaved={(message) => {
            pushToast('success', message)
            setFormTarget(undefined)
            reload()
          }}
        />
      )}

      {deleteTarget && (
        <AdminReasonModal
          title="Hapus FAQ?"
          description={
            <>
              FAQ <strong>{deleteTarget.question}</strong> akan dihapus permanen dari halaman
              bantuan.
            </>
          }
          confirmLabel="Hapus FAQ"
          tone="danger"
          requireReason={false}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </AdminShell>
  )
}
