import { DetailSectionTitle } from "./DetailSectionTitle";
import { DONATION_ACTIVITIES } from "@/features/catalog/data/detail";

export function DonationActivitiesCard() {
  return (
    <section>
      <DetailSectionTitle
        title="Aktivitas Donasi"
        subtitle="Aktivitas donasi terbaru dari para pendonasi."
      />

      <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-4">
          {DONATION_ACTIVITIES.map((activity, index) => (
            <div
              key={`${activity.name}-${index}`}
              className="flex items-start gap-3"
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-[10.5px] font-semibold text-brand-600">
                {activity.name
                  .split(" ")
                  .map((word) => word[0])
                  .slice(0, 2)
                  .join("")}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink">{activity.name}</span>{" "}
                  {activity.text}
                </p>
                <p className="mt-1 text-[10.5px] text-muted">
                  {activity.date}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}