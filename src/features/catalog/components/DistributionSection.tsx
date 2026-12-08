import { useEffect, useState } from "react";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { Icon } from "@/shared/components/ui/Icon";
import { DISTRIBUTIONS } from "@/features/catalog/data/catalog";
import { getDisbursements } from "@/features/catalog/api/disbursementsApi";
import type { DistributionItem } from "@/features/catalog/types";

/**
 * Seksi "Penyaluran Donasi" — latar hijau dengan carousel kartu penyaluran
 * yang melebar sampai tepi layar (mengikuti desain).
 * Data diambil dari `GET /api/disbursements`; bila gagal, memakai data lokal.
 */
export function DistributionSection() {
  const [items, setItems] = useState<DistributionItem[]>(DISTRIBUTIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void getDisbursements({ perPage: 8 })
      .then((result) => {
        if (cancelled) return;
        if (!result.fromFallback && result.items.length > 0) {
          setItems(result.items);
        }
      })
      .catch(() => {
        // Pertahankan DISTRIBUTIONS lokal saat offline.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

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

      <div className="container-x relative mt-7">
        <ScrollReveal direction="up" delayMs={100}>
          <div
            className="catalog-scroll-x flex gap-4 overflow-x-auto pt-1.5 pb-2"
            role="status"
            aria-busy={loading}
          >
            {items.map((item) => (
              <article
                key={item.id}
                className="group flex h-[248px] w-[min(85vw,430px)] shrink-0 flex-col rounded-2xl bg-white p-4 text-ink shadow-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg sm:w-[430px]"
              >
                <div className="flex gap-3.5">
                  <div className="h-[76px] w-[86px] shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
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
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
