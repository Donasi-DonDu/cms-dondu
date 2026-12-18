import { useEffect, useState } from "react";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { Icon } from "@/shared/components/ui/Icon";
import { getDisbursements } from "@/features/catalog/api/disbursementsApi";
import { DISTRIBUTIONS } from "@/features/catalog/data/catalog";
import type { DistributionItem } from "@/features/catalog/types";
import { SkeletonCrossfade } from "@/shared/components/ui/SkeletonCrossfade";
import { waitMinSkeletonDuration } from "@/shared/utils/skeletonDelay";

/**
 * Seksi "Penyaluran Donasi" — latar hijau dengan carousel kartu penyaluran
 * yang melebar sampai tepi layar (mengikuti desain).
 * Data diambil dari `GET /api/disbursements`; bila gagal, memakai data lokal.
 */
export function DistributionSection() {
  const [items, setItems] = useState<DistributionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const startedAt = Date.now();

    void getDisbursements({ perPage: 8 })
      .then((result) => {
        if (cancelled) return;
        // API kosong (mis. backend belum punya laporan) atau gagal →
        // pakai data lokal agar seksi tetap tampil, sesuai dokumentasi komponen.
        setItems(result.items.length > 0 ? result.items : DISTRIBUTIONS);
      })
      .catch(() => {
        if (!cancelled) setItems(DISTRIBUTIONS);
      })
      .finally(async () => {
        await waitMinSkeletonDuration(startedAt);
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && items.length === 0) return null;

  return (
    <section className="distribution-surface relative mt-6 overflow-hidden py-12">
      <div className="container-x relative">
        <ScrollReveal direction="up" className="flex justify-end">
          <div className="max-w-[380px] text-right text-white">
            <h2 className="text-[24px] leading-tight font-semibold text-white sm:text-[28px] lg:text-[32px]">Penyaluran Donasi</h2>
            <p className="mt-2.5 ml-auto max-w-[360px] text-[12.5px] leading-relaxed text-white/90 italic">
              Bantuan yang terkumpul akan disalurkan sesuai kebutuhan penerima dan tujuan
              campaign, dengan proses yang tercatat dan dapat dipantau.
            </p>
          </div>
        </ScrollReveal>
      </div>

      <div className="relative mt-7">
        <ScrollReveal direction="up" delayMs={100}>
          <SkeletonCrossfade
            loading={loading}
            skeleton={
              <div className="catalog-scroll-x flex gap-4 overflow-x-auto pt-1.5 pb-2">
                {Array.from({ length: 3 }, (_, index) => (
                  <article
                    key={index}
                    aria-hidden="true"
                    className="flex h-[248px] w-[min(85vw,430px)] shrink-0 flex-col rounded-2xl bg-white p-4 shadow-card sm:w-[430px]"
                  >
                    <div className="flex gap-3.5">
                      <div className="h-[76px] w-[86px] shrink-0 rounded-xl skeleton-shimmer" />
                      <div className="min-w-0 flex-1 space-y-2 pt-1">
                        <div className="h-3.5 w-4/5 rounded-full skeleton-shimmer" />
                        <div className="h-3.5 w-3/5 rounded-full skeleton-shimmer" />
                        <div className="h-3 w-28 rounded-full skeleton-shimmer" />
                      </div>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-3 w-full rounded-full skeleton-shimmer" />
                      <div className="h-3 w-5/6 rounded-full skeleton-shimmer" />
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-2">
                      <div className="space-y-1.5">
                        <div className="h-2.5 w-20 rounded-full skeleton-shimmer" />
                        <div className="h-3.5 w-28 rounded-full skeleton-shimmer" />
                      </div>
                      <div className="space-y-1.5 text-right">
                        <div className="ml-auto h-2.5 w-14 rounded-full skeleton-shimmer" />
                        <div className="h-3.5 w-24 rounded-full skeleton-shimmer" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            }
          >
            <div className="distribution-marquee-viewport overflow-hidden pt-1.5 pb-2">
              <div className="distribution-marquee-track flex w-max gap-4">
                {[0, 1].map((dupIndex) =>
                  items.map((item) => (
                    <article
                      key={`${dupIndex}-${item.id}`}
                      aria-hidden={dupIndex === 1}
                      className="group flex h-[248px] w-[min(85vw,430px)] shrink-0 flex-col rounded-2xl bg-white p-4 text-ink shadow-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg sm:w-[430px]"
                    >
                      <div className="flex gap-3.5">
                        <div className="h-[76px] w-[86px] shrink-0 overflow-hidden rounded-xl bg-brand-50">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={dupIndex === 0 ? item.imageAlt : ""}
                              loading="lazy"
                              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                            />
                          ) : null}
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-[12.5px] leading-snug font-semibold text-ink">{item.title}</h3>

                          <p className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] text-muted">
                            <Icon name="check-circle" size={12} className="text-brand-500" />
                            {item.organizer}
                          </p>
                        </div>
                      </div>

                      <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-muted">
                        {item.excerpt}
                      </p>

                      <div className="mt-auto flex items-end justify-between gap-3 pt-2">
                        <div>
                          <p className="text-[10px] text-muted">
                            {item.amount.includes("barang disalurkan")
                              ? "Barang Disalurkan"
                              : "Dana Dicairkan"}
                          </p>
                          <p className="mt-1 text-[11.5px] font-semibold text-brand-500">{item.amount}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-[10px] text-muted">Tanggal</p>
                          <p className="mt-1 text-[11.5px] font-semibold text-ink">{item.date}</p>
                        </div>
                      </div>
                    </article>
                  )),
                )}
              </div>
            </div>
          </SkeletonCrossfade>
        </ScrollReveal>
      </div>
    </section>
  );
}
