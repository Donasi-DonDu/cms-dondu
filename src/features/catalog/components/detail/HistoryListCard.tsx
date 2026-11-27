import { Icon } from "@/features/landing/components/shared/Icon";
import type { HistoryEntry } from "@/features/catalog/types";

interface HistoryListCardProps {
  title: string;
  entries: HistoryEntry[];
}

/** Kartu riwayat (penyaluran dana / donasi barang) dengan chip status. */
export function HistoryListCard({ title, entries }: HistoryListCardProps) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <h2 className="mb-4 text-[14px] font-semibold text-ink">{title}</h2>

      <div className="grid gap-4">
        {entries.map((entry, index) => (
          <article key={`${entry.title}-${index}`} className="flex gap-3">
            <span className="mt-1.5 grid size-2.5 shrink-0 place-items-center rounded-full bg-brand-500">
              <span className="size-1 rounded-full bg-white" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <p className="text-[12px] font-medium text-ink">
                  {entry.title}
                </p>
                <span className="text-[10.5px] text-muted">{entry.date}</span>
              </div>

              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                {entry.amount ? (
                  <span className="font-semibold text-brand-500">
                    {entry.amount}{" "}
                  </span>
                ) : null}
                {entry.description}
              </p>

              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] text-brand-600">
                <Icon name="check-circle" size={11} />
                {entry.status}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
