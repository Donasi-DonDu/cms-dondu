import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CAMPAIGNS, CATEGORIES, FEATURED_IDS } from '@/shared/constants/campaigns'
import type { Campaign, CategoryFilter } from '@/shared/types'
import { CampaignCard } from '@/shared/components/ui/CampaignCard'
import { CampaignCarousel } from '@/features/landing/components/CampaignCarousel'
import { Blob } from '@/shared/components/ui/Blob'
import { Icon } from '@/shared/components/ui/Icon'
import { ScrollReveal } from '@/shared/components/ui/ScrollReveal'

interface CampaignSectionProps {
  query: string
  onDonate?: (campaign: Campaign) => void
  onResetQuery: () => void
}

const FILTERS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  ...CATEGORIES.map((category) => ({ id: category.id as CategoryFilter, label: category.label })),
]

const FEATURED = CAMPAIGNS.filter((campaign) =>
  (FEATURED_IDS as readonly string[]).includes(campaign.id),
)

export function CampaignSection({ query, onDonate, onResetQuery }: CampaignSectionProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all')

  const campaigns = useMemo(() => {
    const keyword = query.trim().toLowerCase()

    return CAMPAIGNS.filter((campaign) => {
      const matchesCategory = filter === 'all' || campaign.category === filter
      const matchesQuery =
        !keyword ||
        `${campaign.title} ${campaign.excerpt} ${campaign.organizer} ${campaign.tags.join(' ')}`
          .toLowerCase()
          .includes(keyword)

      return matchesCategory && matchesQuery
    })
  }, [filter, query])

  return (
    <section id="kampanye" className="relative scroll-mt-24 pt-14 pb-10 sm:pt-20 sm:pb-12">
      <Blob tone="strong" edge="left" className="bottom-[-7rem] left-[-14rem] size-[34rem]" />
      <Blob tone="soft" edge="right" className="right-[-16rem] bottom-[-2rem] size-[36rem]" />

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
          {FILTERS.map((item) => {
            const isActive = filter === item.id

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(item.id)}
                className={[
                  'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border px-4 py-2 text-[11.5px] leading-none transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95',
                  isActive
                    ? 'border-brand-500 bg-brand-500 font-medium text-white shadow-xs'
                    : 'border-line bg-white text-ink/70 hover:border-brand-300 hover:text-brand-600',
                ].join(' ')}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        {campaigns.length > 0 ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:gap-6">
            {campaigns.map((campaign, index) => (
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
          <div className="mt-7 rounded-2xl border border-dashed border-line bg-white p-10 text-center">
            <Icon name="search" size={26} className="mx-auto text-brand-500" />
            <p className="mt-3 text-[13px] text-muted">
              Tidak ada penggalangan dana yang cocok dengan pencarianmu.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all')
                onResetQuery()
              }}
              className="mt-4 inline-flex rounded-full bg-brand-500 px-5 py-2 text-[12px] font-medium text-white transition hover:bg-brand-600"
            >
              Tampilkan semua
            </button>
          </div>
        )}
      </div>

      {campaigns.length > 0 && filter === 'all' && !query.trim() ? (
        <div className="container-x mt-6">
          <CampaignCarousel items={FEATURED} />
        </div>
      ) : null}
    </section>
  )
}