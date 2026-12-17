/**
 * Tab garis bawah untuk membagi status di dalam satu halaman.
 * Item aktif memakai teks emerald + garis 2px, tanpa kapsul tebal.
 */
export interface UnderlineTabItem<T extends string> {
  id: T
  label: string
  count?: number
}

export function UnderlineTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
}: {
  items: Array<UnderlineTabItem<T>>
  value: T
  onChange: (next: T) => void
  ariaLabel?: string
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="admin-scroll flex items-center gap-5 overflow-x-auto border-b border-[#F0F0F0]"
    >
      {items.map((item) => {
        const active = value === item.id
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`admin-tab shrink-0 ${active ? 'admin-tab--active' : ''}`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span className="admin-tab-count">{item.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}
