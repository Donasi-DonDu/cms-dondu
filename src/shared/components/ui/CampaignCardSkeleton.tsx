/**
 * Placeholder skeleton untuk `CampaignCard` saat data campaign sedang dimuat dari API.
 */
export function CampaignCardSkeleton() {
  return (
    <article
      aria-hidden="true"
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card"
    >
      <div className="relative aspect-[16/9] skeleton-shimmer">
        <div className="absolute inset-x-3 top-3 flex gap-2">
          <span className="h-6 w-20 rounded-full bg-white/80" />
          <span className="h-6 w-16 rounded-full bg-white/80" />
        </div>
        <span className="absolute top-3 right-3 size-8 rounded-full bg-white/80" />
        <span className="absolute right-3 bottom-3 h-6 w-24 rounded-full bg-white/80" />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="h-5 w-4/5 rounded-full skeleton-shimmer" />
        <div className="mt-2 h-5 w-3/5 rounded-full skeleton-shimmer" />

        <div className="mt-3 space-y-2">
          <div className="h-3 w-full rounded-full skeleton-shimmer" />
          <div className="h-3 w-11/12 rounded-full skeleton-shimmer" />
          <div className="h-3 w-2/3 rounded-full skeleton-shimmer" />
        </div>

        <div className="mt-4 flex items-center gap-2">
          <span className="size-3.5 rounded-full skeleton-shimmer" />
          <div className="h-3 w-36 rounded-full skeleton-shimmer" />
        </div>

        <div className="mt-4">
          <div className="h-2 w-full rounded-full skeleton-shimmer" />
          <div className="mt-2.5 flex items-baseline justify-between gap-3">
            <div className="h-3.5 w-24 rounded-full skeleton-shimmer" />
            <div className="h-3 w-28 rounded-full skeleton-shimmer" />
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-3">
            <div className="h-3 w-20 rounded-full skeleton-shimmer" />
            <div className="h-3 w-16 rounded-full skeleton-shimmer" />
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="h-10 w-36 rounded-full skeleton-shimmer" />
          <div className="h-4 w-24 rounded-full skeleton-shimmer" />
        </div>
      </div>
    </article>
  );
}
