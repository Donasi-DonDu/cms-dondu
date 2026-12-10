import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Campaign } from '@/shared/types'
import { searchCampaigns } from '@/features/catalog/api/campaignsApi'
import { getMasterData } from '@/features/catalog/api/masterDataApi'
import { CampaignCard } from '@/shared/components/ui/CampaignCard'
import { CampaignCardSkeleton } from '@/shared/components/ui/CampaignCardSkeleton'
import { SkeletonCrossfade } from '@/shared/components/ui/SkeletonCrossfade'
import { waitMinSkeletonDuration } from '@/shared/utils/skeletonDelay'
import { CampaignCarousel } from '@/features/landing/components/CampaignCarousel'
import { Icon } from '@/shared/components/ui/Icon'
import { ScrollReveal } from '@/shared/components/ui/ScrollReveal'

interface CampaignSectionProps {
  query: string
  onDonate?: (campaign: Campaign) => void
  onResetQuery: () => void
}

interface CategoryPill {
  id: number
  label: string
}

const INITIAL_PILLS: CategoryPill[] = [{ id: 0, label: 'Semua' }]

const ITEMS_PER_REQUEST = 8

export function CampaignSection({ query, onDonate, onResetQuery }: CampaignSectionProps) {
  const [items, setItems] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [pills, setPills] = useState<CategoryPill[]>(INITIAL_PILLS)
  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null)

  // Muat daftar kategori asli dari master data; pertahankan pill statis bila gagal.
  useEffect(() => {
    let cancelled = false

    void getMasterData().then((master) => {
      if (cancelled || master.campaign_categories.length === 0) return
      setPills([
        { id: 0, label: 'Semua' },
        ...master.campaign_categories.map((category) => ({
          id: category.id,
          label: category.name,
        })),
      ])
    })

    return () => {
      cancelled = true
    }
  }, [])

  // Refetch daftar campaign saat kategori berubah. Percaya API saat
  // `fromFallback` false (termasuk hasil kosong); pertahankan data saat ini
  // bila memang memakai fallback (offline).
  useEffect(() => {
    const controller = new AbortController()
    const startedAt = Date.now()
    setLoading(true)

    const categoryId = activeCategoryId && activeCategoryId !== 0 ? activeCategoryId : undefined

    void searchCampaigns({
      perPage: ITEMS_PER_REQUEST,
      ...(categoryId !== undefined && { categoryId }),
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          setItems(result.fromFallback ? [] : result.items)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setItems([])
        }
      })
      .finally(async () => {
        await waitMinSkeletonDuration(startedAt, undefined, controller.signal)
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [activeCategoryId])

  // Pencarian dilakukan di sisi klien terhadap daftar yang sudah dimuat.
  const visibleItems = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return items

    return items.filter((campaign) =>
      `${campaign.title} ${campaign.excerpt} ${campaign.organizer} ${campaign.tags.join(' ')}`
        .toLowerCase()
        .includes(keyword),
    )
  }, [items, query])

  const featured = items.slice(0, 3)
  const showCarousel = activeCategoryId === null && !query.trim() && featured.length >= 2

  return (
    <section id="kampanye" className="relative scroll-mt-24 pt-14 pb-10 sm:pt-20 sm:pb-12">
      <div className="container-x">
        <ScrollReveal direction="up">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]">
                Penggalangan Dana Yang Sedang Berjalan
              </h2>
              <p className="mt-2 text-[12.5px] text-ink/80">Bantu Mereka Yang Sedang Membutuhkan</p>
            </div>

            <Link
              to="/katalog#katalog-donasi"
              className="group ml-auto inline-flex items-center gap-2 text-[12.5px] font-medium text-ink/80 transition hover:text-brand-600"
            >
              Lihat Lainnya
              <Icon
                name="arrow-right"
                size={15}
                className="transition group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </ScrollReveal>

        <div
          className="no-scrollbar -mx-1 mt-3 flex gap-2.5 overflow-x-auto overflow-y-visible px-1 py-2"
          role="group"
          aria-label="Filter kategori campaign"
        >
          {pills.map((pill) => {
            const isActive = (activeCategoryId ?? 0) === pill.id

            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveCategoryId(pill.id === 0 ? null : pill.id)}
                className={[
                  'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 text-[11.5px] leading-none transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95',
                  isActive
                    ? 'border-brand-500 bg-brand-500 font-medium text-white shadow-xs'
                    : 'border-line bg-white text-ink/70 hover:border-brand-300 hover:text-brand-600',
                ].join(' ')}
              >
                {pill.label}
              </button>
            )
          })}
        </div>

        <SkeletonCrossfade
          loading={loading}
          className="mt-5"
          skeleton={
            <div
              className="grid gap-5 lg:grid-cols-2 lg:gap-6"
              role="status"
              aria-label="Memuat penggalangan dana"
            >
              {Array.from({ length: 4 }, (_, index) => (
                <CampaignCardSkeleton key={index} />
              ))}
            </div>
          }
        >
          {visibleItems.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
              {visibleItems.map((campaign, index) => (
                <ScrollReveal
                  key={campaign.id}
                  direction="up"
                  delayMs={Math.min(index * 70, 280)}
                  className="h-full"
                >
                  <CampaignCard campaign={campaign} onDonate={onDonate} />
                </ScrollReveal>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center">
              <Icon name="search" size={26} className="mx-auto text-brand-500" />
              <p className="mt-3 text-[13px] text-muted">
                Tidak ada penggalangan dana yang cocok dengan pencarianmu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategoryId(null)
                  onResetQuery()
                }}
                className="mt-4 inline-flex rounded-full bg-brand-500 px-5 py-2 text-[12px] font-medium text-white transition hover:bg-brand-600"
              >
                Tampilkan semua
              </button>
            </div>
          )}
        </SkeletonCrossfade>
      </div>

      {!loading && showCarousel ? (
        <div className="container-x mt-6">
          <CampaignCarousel items={featured} />
        </div>
      ) : null}
    </section>
  )
}
