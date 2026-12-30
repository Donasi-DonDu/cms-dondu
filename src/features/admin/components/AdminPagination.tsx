import { ChevronLeft, ChevronRight } from 'lucide-react'

type PageItem =
  | { type: 'page'; value: number }
  | { type: 'ellipsis'; key: string }

function buildPageItems(page: number, lastPage: number): PageItem[] {
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => ({
      type: 'page' as const,
      value: index + 1,
    }))
  }

  const items: PageItem[] = [{ type: 'page', value: 1 }]
  const start = Math.max(2, page - 1)
  const end = Math.min(lastPage - 1, page + 1)

  if (start > 2) items.push({ type: 'ellipsis', key: 'start' })
  for (let value = start; value <= end; value += 1) {
    items.push({ type: 'page', value })
  }
  if (end < lastPage - 1) items.push({ type: 'ellipsis', key: 'end' })
  items.push({ type: 'page', value: lastPage })

  return items
}

export function AdminPagination({
  page,
  lastPage,
  onChange,
  label = 'Paginasi daftar',
}: {
  page: number
  lastPage: number
  onChange: (nextPage: number) => void
  label?: string
}) {
  if (lastPage <= 1) return null

  const items = buildPageItems(page, lastPage)

  return (
    <nav className="admu-pagination" aria-label={label}>
      <button
        type="button"
        className="admu-page-btn"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Halaman sebelumnya"
      >
        <ChevronLeft size={15} strokeWidth={2} aria-hidden="true" />
      </button>

      {items.map((item) => {
        if (item.type === 'ellipsis') {
          return (
            <span key={`ellipsis-${item.key}`} className="admu-page-ellipsis" aria-hidden="true">
              ...
            </span>
          )
        }

        const isCurrent = item.value === page
        return (
          <button
            key={item.value}
            type="button"
            className={`admu-page-btn admu-page-btn--number${isCurrent ? ' admu-page-btn--current' : ''}`}
            onClick={() => onChange(item.value)}
            aria-label={`Halaman ${item.value}`}
            aria-current={isCurrent ? 'page' : undefined}
          >
            {item.value}
          </button>
        )
      })}

      <button
        type="button"
        className="admu-page-btn"
        onClick={() => onChange(page + 1)}
        disabled={page >= lastPage}
        aria-label="Halaman berikutnya"
      >
        <ChevronRight size={15} strokeWidth={2} aria-hidden="true" />
      </button>
    </nav>
  )
}
