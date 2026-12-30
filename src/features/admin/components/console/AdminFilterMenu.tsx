import { useEffect, useId, useRef, useState } from 'react'
import { Filter as FilterIcon } from 'lucide-react'

export interface AdminFilterOption {
  value: string
  label: string
}

export interface AdminFilterField {
  id: string
  label: string
  value: string
  options: AdminFilterOption[]
  onChange: (value: string) => void
  defaultValue?: string
}

export function AdminFilterMenu({
  fields,
  panelLabel = 'Filter daftar',
  buttonLabel = 'Filter',
  onReset,
}: {
  fields: AdminFilterField[]
  panelLabel?: string
  buttonLabel?: string
  onReset?: () => void
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const wrapperRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const firstFieldRef = useRef<HTMLSelectElement>(null)

  const activeCount = fields.filter(
    (field) => field.value !== (field.defaultValue ?? ''),
  ).length

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      window.requestAnimationFrame(() => triggerRef.current?.focus())
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    firstFieldRef.current?.focus()
  }, [open])

  const handleReset = () => {
    if (onReset) {
      onReset()
      return
    }
    for (const field of fields) {
      const resetValue = field.defaultValue ?? ''
      if (field.value !== resetValue) field.onChange(resetValue)
    }
  }

  const closeAndRestoreFocus = () => {
    setOpen(false)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  return (
    <div ref={wrapperRef} className="admu-filter-anchor">
      <button
        ref={triggerRef}
        type="button"
        className={`admu-btn admu-btn--outline${open ? ' is-open' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((previous) => !previous)}
      >
        <FilterIcon size={15} strokeWidth={1.9} aria-hidden="true" />
        <span>{buttonLabel}</span>
        {activeCount > 0 && (
          <>
            <span className="admu-filter-count" aria-hidden="true">
              {activeCount}
            </span>
            <span className="sr-only">, {activeCount} filter aktif</span>
          </>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          className="admu-filter-panel"
          role="group"
          aria-label={panelLabel}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              event.stopPropagation()
              closeAndRestoreFocus()
            }
          }}
        >
          {fields.map((field, index) => (
            <label key={field.id} className="admu-field">
              <span className="admu-field__label">{field.label}</span>
              <select
                ref={index === 0 ? firstFieldRef : undefined}
                className="admu-select"
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
              >
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          ))}

          <div className="admu-filter-panel__foot">
            <button
              type="button"
              className="admu-text-btn"
              onClick={handleReset}
              disabled={activeCount === 0}
            >
              Atur ulang
            </button>
            <button
              type="button"
              className="admu-btn admu-btn--quiet admu-btn--sm"
              onClick={closeAndRestoreFocus}
            >
              Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
