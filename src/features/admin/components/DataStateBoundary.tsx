import type { ReactNode } from 'react'

import type { ViewDataState } from '@/features/admin/types/admin'

interface DataStateBoundaryProps {
  state: ViewDataState
  loadingLabel?: string
  emptyTitle?: string
  emptyDescription?: string
  emptyActionLabel?: string
  onEmptyAction?: () => void
  errorTitle?: string
  errorDescription?: string
  onRetry?: () => void
  children: ReactNode
}

/**
 * State Loading, Empty, Error, dan Normal dengan tampilan tenang dan terstruktur (R-27).
 */
export function DataStateBoundary({
  state,
  loadingLabel = 'Memuat data platform DonDu...',
  emptyTitle = 'Belum ada data untuk filter ini',
  emptyDescription = 'Ubah kata kunci pencarian atau atur ulang filter untuk menampilkan data lainnya.',
  emptyActionLabel = 'Atur Ulang Filter',
  onEmptyAction,
  errorTitle = 'Gagal memuat data',
  errorDescription = 'Terjadi gangguan saat mengambil data. Muat ulang beberapa saat lagi.',
  onRetry,
  children,
}: DataStateBoundaryProps) {
  if (state === 'loading') {
    return (
      <div
        className="admin-hairline-card p-6"
        role="status"
        aria-live="polite"
        aria-label={loadingLabel}
      >
        <p className="mb-4 text-[13px] font-medium text-[#5A6861]">{loadingLabel}</p>
        <div className="divide-y divide-[#F0F3F1]">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="grid grid-cols-12 items-center gap-4 py-3.5">
              <div className="skeleton-shimmer col-span-4 h-3.5 rounded" />
              <div className="skeleton-shimmer col-span-3 h-3.5 rounded" />
              <div className="skeleton-shimmer col-span-3 h-3.5 rounded" />
              <div className="skeleton-shimmer col-span-2 h-5 rounded" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (state === 'error') {
    return (
      <div
        className="rounded-2xl border border-[#D92D20]/25 bg-[#FFF1F1] p-8 text-center"
        role="alert"
      >
        <h3 className="text-[16px] font-semibold text-[#111815]">{errorTitle}</h3>
        <p className="mx-auto mt-1.5 max-w-md text-[13.5px] text-[#5A6861]">
          {errorDescription}
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-[10px] bg-[#D92D20] px-5 text-[13.5px] font-medium text-white hover:bg-[#B42318]"
          >
            Muat Ulang
          </button>
        )}
      </div>
    )
  }

  if (state === 'empty') {
    return (
      <div className="admin-hairline-card p-10 text-center">
        <h3 className="text-[16px] font-semibold text-[#111815]">{emptyTitle}</h3>
        <p className="mx-auto mt-1.5 max-w-md text-[13.5px] text-[#5A6861]">
          {emptyDescription}
        </p>
        {onEmptyAction && (
          <button
            type="button"
            onClick={onEmptyAction}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-[10px] border border-[#E6EBE8] bg-white px-4 text-[13.5px] font-medium text-[#056B4A] hover:bg-[#EDF9F6]"
          >
            {emptyActionLabel}
          </button>
        )}
      </div>
    )
  }

  return <>{children}</>
}
