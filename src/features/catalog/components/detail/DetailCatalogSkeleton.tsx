/**
 * Placeholder skeleton untuk `DetailCatalogPage` saat detail campaign dimuat dari API.
 */
export function DetailCatalogSkeleton() {
  return (
    <div
      className="container-x"
      role="status"
      aria-label="Memuat detail campaign"
    >
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2">
        <div className="h-3.5 w-24 rounded-full skeleton-shimmer" />
        <div className="h-3.5 w-3 rounded-full skeleton-shimmer" />
        <div className="h-3.5 w-28 rounded-full skeleton-shimmer" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-8">
        {/* Kolom kiri */}
        <div className="flex min-w-0 flex-col gap-6">
          <div>
            <div className="flex gap-2">
              <span className="h-7 w-24 rounded-full skeleton-shimmer" />
              <span className="h-7 w-28 rounded-full skeleton-shimmer" />
            </div>

            <div className="mt-4 h-8 w-4/5 rounded-full skeleton-shimmer" />
            <div className="mt-2 h-8 w-3/5 rounded-full skeleton-shimmer" />

            <div className="mt-4 space-y-2">
              <div className="h-3.5 w-full rounded-full skeleton-shimmer" />
              <div className="h-3.5 w-5/6 rounded-full skeleton-shimmer" />
            </div>

            <div className="mt-4 flex items-center gap-2">
              <span className="size-6 rounded-full skeleton-shimmer" />
              <div className="h-3.5 w-40 rounded-full skeleton-shimmer" />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-brand-50/60 px-4 py-4 sm:px-5">
              {[0, 1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <div className="h-3 w-16 rounded-full skeleton-shimmer" />
                  <div className="h-4 w-24 rounded-full skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>

          {/* Tentang Campaign */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="h-5 w-36 rounded-full skeleton-shimmer" />
            <div className="mt-4 space-y-2.5">
              <div className="h-3 w-full rounded-full skeleton-shimmer" />
              <div className="h-3 w-full rounded-full skeleton-shimmer" />
              <div className="h-3 w-4/5 rounded-full skeleton-shimmer" />
              <div className="h-3 w-3/4 rounded-full skeleton-shimmer" />
            </div>
          </div>

          {/* Barang yang Dapat Didonasikan */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="h-5 w-56 rounded-full skeleton-shimmer" />
            <div className="mt-2 h-3 w-72 rounded-full skeleton-shimmer" />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 rounded-xl border border-line bg-gray-50 p-4"
                >
                  <div className="h-4 w-32 rounded-full skeleton-shimmer" />
                  <div className="mt-2 h-3 w-full rounded-full skeleton-shimmer" />
                  <div className="mt-4 flex gap-2">
                    <span className="h-5 w-16 rounded-full skeleton-shimmer" />
                    <span className="h-5 w-16 rounded-full skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Aktivitas Donasi */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="h-5 w-36 rounded-full skeleton-shimmer" />
            <div className="mt-4 space-y-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="size-9 shrink-0 rounded-full skeleton-shimmer" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-3/4 rounded-full skeleton-shimmer" />
                    <div className="h-3 w-28 rounded-full skeleton-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kolom kanan */}
        <aside className="flex min-w-0 flex-col gap-6">
          {/* Kartu progress */}
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
            <div className="aspect-[16/9] skeleton-shimmer" />
            <div className="p-5 sm:p-6">
              <div className="h-3.5 w-32 rounded-full skeleton-shimmer" />
              <div className="mt-3 h-2 w-full rounded-full skeleton-shimmer" />
              <div className="mt-3 flex justify-between">
                <div className="h-4 w-24 rounded-full skeleton-shimmer" />
                <div className="h-3.5 w-28 rounded-full skeleton-shimmer" />
              </div>
              <div className="mt-5 h-11 w-full rounded-full skeleton-shimmer" />
              <div className="mt-2.5 h-11 w-full rounded-full skeleton-shimmer" />
            </div>
          </div>

          {/* Penggalang Dana */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="h-5 w-36 rounded-full skeleton-shimmer" />
            <div className="mt-4 flex items-center gap-3">
              <span className="size-10 rounded-full skeleton-shimmer" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-36 rounded-full skeleton-shimmer" />
                <div className="h-3 w-28 rounded-full skeleton-shimmer" />
              </div>
            </div>
            <div className="mt-4 h-10 w-full rounded-full skeleton-shimmer" />
          </div>

          {/* Lokasi Penyerahan */}
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="h-5 w-36 rounded-full skeleton-shimmer" />
            <div className="mt-4 space-y-3">
              {[0, 1].map((item) => (
                <div
                  key={item}
                  className="h-20 rounded-xl border border-line bg-gray-50 p-3.5"
                >
                  <div className="h-3.5 w-44 rounded-full skeleton-shimmer" />
                  <div className="mt-2 h-3 w-3/4 rounded-full skeleton-shimmer" />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
