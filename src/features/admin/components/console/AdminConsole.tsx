import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { ImageOff, Search, X, type LucideIcon } from 'lucide-react'

import { AdminPagination } from '@/features/admin/components/AdminPagination'
import type { ApiPagination } from '@/shared/lib/api-client'
import { formatNumber } from '@/features/admin/utils/formatters'

export type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'primary'

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="admu-header admu-header--row">
      <div>
        <h1 className="admu-title">{title}</h1>
        {description && <p className="admu-subtitle">{description}</p>}
      </div>
      {actions && <div className="admu-header__actions">{actions}</div>}
    </header>
  )
}

export interface AdminStatItem {
  label: string
  value: string
  hint?: string
  icon?: LucideIcon
}

export function AdminStatGrid({ items }: { items: AdminStatItem[] }) {
  return (
    <div className="admu-stats">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <article key={item.label} className="admu-stat">
            <div className="admu-stat__text">
              <p className="admu-stat__label">{item.label}</p>
              <p className="admu-stat__value">{item.value}</p>
              {item.hint && <p className="admu-stat__hint">{item.hint}</p>}
            </div>
            {Icon && (
              <span className="admu-stat__icon" aria-hidden="true">
                <Icon size={17} strokeWidth={1.9} />
              </span>
            )}
          </article>
        )
      })}
    </div>
  )
}

export interface AdminTabOption<T extends string> {
  value: T
  label: string
  count?: number
}

export function AdminTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: Array<AdminTabOption<T>>
  value: T
  onChange: (next: T) => void
  label: string
}) {
  const listRef = useRef<HTMLDivElement>(null)

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + direction + tabs.length) % tabs.length
    onChange(tabs[nextIndex].value)
    window.requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      buttons?.[nextIndex]?.focus()
    })
  }

  return (
    <div ref={listRef} className="admu-tabbar" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => {
        const selected = tab.value === value
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className="admu-tab"
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span className="admu-tab__count">{formatNumber(tab.count)}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function AdminSearchInput({
  value,
  onChange,
  placeholder,
  label,
  inputRef,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  inputRef?: RefObject<HTMLInputElement | null>
}) {
  const id = useId()
  return (
    <div className="admu-search">
      <Search size={15} strokeWidth={1.9} aria-hidden="true" className="admu-search__icon" />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        className="admu-search__input"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      {value && (
        <button
          type="button"
          className="admu-search__clear"
          onClick={() => {
            onChange('')
            inputRef?.current?.focus()
          }}
          aria-label="Hapus kata kunci pencarian"
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export function AdminStatusPill({
  tone,
  children,
}: {
  tone: StatusTone
  children: ReactNode
}) {
  return (
    <span className={`admu-badge admu-badge--${tone}`}>
      <span className="admu-badge__dot" aria-hidden="true" />
      {children}
    </span>
  )
}

export function AdminThumb({
  src,
  alt,
  wide = false,
}: {
  src?: string | null
  alt: string
  wide?: boolean
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const className = `admu-thumb${wide ? ' admu-thumb--wide' : ''}`

  if (!src || failed) {
    return (
      <span className={className} aria-label={`Gambar ${alt} tidak tersedia`}>
        <ImageOff size={16} strokeWidth={1.8} aria-hidden="true" />
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

export function AdminTableMessage({
  colSpan,
  title,
  text,
  tone = 'empty',
  onRetry,
  action,
}: {
  colSpan: number
  title: string
  text: string
  tone?: 'empty' | 'error'
  onRetry?: () => void
  action?: ReactNode
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="admu-state-cell">
        <div className="admu-state" role={tone === 'error' ? 'alert' : undefined}>
          <h2 className="admu-state__title">{title}</h2>
          <p className="admu-state__text">{text}</p>
          {onRetry && (
            <button type="button" className="admu-btn admu-btn--quiet" onClick={onRetry}>
              Coba lagi
            </button>
          )}
          {action}
        </div>
      </td>
    </tr>
  )
}

export function AdminSkeletonRows({
  columns,
  rows = 5,
}: {
  columns: number
  rows?: number
}) {
  return (
    <>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <tr key={`skeleton-${rowIndex}`} className="admu-skeleton-row" aria-hidden="true">
          {Array.from({ length: columns }, (_, cellIndex) => (
            <td key={cellIndex} className="admu-cell">
              <span
                className={`admu-skeleton admu-skeleton--line ${
                  cellIndex === 0
                    ? 'admu-skeleton--w80'
                    : cellIndex === columns - 1
                      ? 'admu-skeleton--w50'
                      : 'admu-skeleton--w60'
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export function AdminListFooter({
  pagination,
  itemCount,
  itemLabel,
  loading,
  onPageChange,
  paginationLabel,
}: {
  pagination: ApiPagination | null
  itemCount: number
  itemLabel: string
  loading: boolean
  onPageChange: (nextPage: number) => void
  paginationLabel: string
}) {
  let text = ''
  if (loading) {
    text = `Memuat data ${itemLabel}...`
  } else if (pagination) {
    const first =
      pagination.total === 0
        ? 0
        : (pagination.current_page - 1) * pagination.per_page + 1
    const last = pagination.total === 0 ? 0 : first + itemCount - 1
    text = `Menampilkan ${formatNumber(first)}–${formatNumber(last)} dari ${formatNumber(pagination.total)} ${itemLabel}`
  }

  if (!text && !pagination) return null

  return (
    <footer className="admu-panel__foot">
      <p className="admu-panel__count" aria-live="polite">
        {text}
      </p>
      {!loading && pagination && pagination.last_page > 1 && (
        <AdminPagination
          page={pagination.current_page}
          lastPage={pagination.last_page}
          onChange={onPageChange}
          label={paginationLabel}
        />
      )}
    </footer>
  )
}

export function AdminDetailSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="admu-detail-section">
      <h3 className="admu-detail-section__title">{title}</h3>
      {children}
    </section>
  )
}

export function AdminDetailGrid({
  children,
  columns = 2,
}: {
  children: ReactNode
  columns?: 1 | 2 | 3
}) {
  const className =
    columns === 1
      ? 'admu-detail-grid admu-detail-grid--single'
      : columns === 3
        ? 'admu-detail-grid admu-detail-grid--three'
        : 'admu-detail-grid'
  return <dl className={className}>{children}</dl>
}

export function AdminDetailItem({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="admu-detail-item">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function AdminDetailSkeleton() {
  return (
    <div className="admu-detail-skeleton" role="status" aria-live="polite">
      <span className="sr-only">Memuat detail</span>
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
  )
}

export function AdminPanel({
  children,
  className = '',
  labelledBy,
  busy = false,
  progress = false,
  panelRef,
}: {
  children: ReactNode
  className?: string
  labelledBy?: string
  busy?: boolean
  progress?: boolean
  panelRef?: RefObject<HTMLElement | null>
}) {
  return (
    <section
      ref={panelRef}
      className={`admu-panel${className ? ` ${className}` : ''}`}
      aria-labelledby={labelledBy}
      aria-busy={busy}
    >
      <div className="admu-progress" data-visible={progress} aria-hidden="true" />
      {children}
    </section>
  )
}

export function AdminInfoNotice({
  children,
  tone = 'info',
  icon: Icon,
}: {
  children: ReactNode
  tone?: 'info' | 'warning'
  icon?: LucideIcon
}) {
  return (
    <div className={`admu-notice${tone === 'warning' ? ' admu-notice--warning' : ''}`}>
      {Icon && <Icon size={16} strokeWidth={1.9} aria-hidden="true" />}
      <div>{children}</div>
    </div>
  )
}
