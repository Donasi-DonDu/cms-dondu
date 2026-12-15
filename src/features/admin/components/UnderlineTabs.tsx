/**
 * Tab garis bawah minimalis untuk menggantikan barisan tombol kapsul di atas tabel.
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
}: {
  items: Array<UnderlineTabItem<T>>
  value: T
  onChange: (next: T) => void
}) {
  return (
    <div
      role="tablist"
      className="admin-scroll flex items-center gap-5 overflow-x-auto border-b border-[#E6EBE8]"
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
            className={`relative flex min-h-[42px] shrink-0 items-center gap-1.5 pb-2.5 text-[13.5px] transition-colors ${
              active
                ? 'font-semibold text-[#06865D]'
                : 'font-medium text-[#5A6861] hover:text-[#111815]'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`admin-tabular text-[12px] ${
                  active ? 'text-[#056B4A]' : 'text-[#8C9992]'
                }`}
              >
                {item.count}
              </span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#06865D]"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
