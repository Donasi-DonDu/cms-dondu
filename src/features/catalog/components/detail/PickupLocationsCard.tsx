import { DetailSectionTitle } from "./DetailSectionTitle";
import { PICKUP_LOCATIONS } from "@/features/catalog/data/detail";

export function PickupLocationsCard() {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <DetailSectionTitle
        title="Lokasi Penyerahan"
        subtitle="Lihat lokasi yang tersedia di tempatmu."
      />

      <div className="grid gap-3">
        {PICKUP_LOCATIONS.map((location, index) => (
          <article
            key={`${location.address}-${index}`}
            className="rounded-xl border border-line px-3.5 py-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-ink">
                  {location.name}
                </p>
                <p className="mt-1 text-[11px] text-muted">
                  {location.address}
                </p>
                <p className="mt-0.5 text-[11px] text-muted">{location.time}</p>
              </div>

              {location.isNearest ? (
                <span className="shrink-0 text-[10px] font-semibold tracking-wide text-brand-500">
                  TERDEKAT
                </span>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
