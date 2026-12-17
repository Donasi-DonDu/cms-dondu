import type { ReactNode } from 'react'

/**
 * Baris filter di atas tabel: pencarian, pilihan filter, dan tombol atur ulang.
 * Diletakkan di luar kartu tabel agar kartu tabel tetap fokus pada data.
 */
export function FilterBar({
  children,
  onReset,
  resetLabel = 'Atur Ulang',
  meta,
}: {
  children: ReactNode
  onReset?: () => void
  resetLabel?: string
  meta?: ReactNode
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="flex flex-1 flex-wrap items-center gap-3">{children}</div>
      <div className="flex items-center gap-3">
        {meta}
        {onReset && (
          <button type="button" className="admin-btn admin-btn--sm admin-btn--quiet" onClick={onReset}>
            {resetLabel}
          </button>
        )}
      </div>
    </div>
  )
}

/** Kolom filter standar agar tinggi dan lebar konsisten antar halaman. */
export function FilterSearch({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string
  onChange: (next: string) => void
  placeholder: string
  label: string
}) {
  return (
    <label className="relative block w-full sm:w-[260px]">
      <span className="sr-only">{label}</span>
      <input
        type="search"
        className="admin-input pl-9"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <svg
        aria-hidden="true"
        width="15"
        height="15"
        viewBox="0 0 16 16"
        fill="none"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#616161]"
      >
        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </label>
  )
}

export function FilterSelect({
  value,
  onChange,
  options,
  label,
}: {
  value: string
  onChange: (next: string) => void
  options: Array<{ value: string; label: string }>
  label: string
}) {
  return (
    <label className="block w-full sm:w-auto">
      <span className="sr-only">{label}</span>
      <select className="admin-select w-full sm:w-auto" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}
