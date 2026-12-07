import { DetailSectionTitle } from "./DetailSectionTitle";
import type { DonationActivity } from "@/features/catalog/types";

interface DonationActivitiesCardProps {
  activities?: DonationActivity[];
}

export function DonationActivitiesCard({ activities }: DonationActivitiesCardProps) {
  const donationActivities = activities ?? [
    { name: "Ari Rahmawati", text: "telah mendonasikan uang sebesar Rp 250.000 untuk campaign ini.", date: "24 Nov 2026 · 15.30 WIB" },
    { name: "Dimas Pratama", text: "telah mendonasikan 2 kardus mi instan ke Posko Arktula — Probolinggo.", date: "24 Nov 2026 · 14.15 WIB" },
    { name: "Ari Rahmawati", text: "telah mendonasikan uang sebesar Rp 250.000 untuk campaign ini.", date: "24 Nov 2026 · 12.30 WIB" },
    { name: "Dimas Pratama", text: "telah mendonasikan 2 kardus mi instan ke Posko Arktula — Probolinggo.", date: "24 Nov 2026 · 10.15 WIB" },
  ];

  return (
    <section>
      <DetailSectionTitle
        title="Aktivitas Donasi"
        subtitle="Aktivitas donasi terbaru dari para pendonasi."
      />

      <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-4">
          {donationActivities.map((activity, index) => (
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
