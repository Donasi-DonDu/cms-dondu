import { DISCLAIMER } from "../data";
import type { HandoverLocation } from "../types";

interface StepLocationProps {
  locations: HandoverLocation[];
  locationId: string;
  dropoffSchedule?: string;
  loading?: boolean;
  error: string;
  submitting?: boolean;
  onSelect: (id: string) => void;
  onScheduleChange?: (value: string) => void;
  onSubmit: () => void;
}

export function StepLocation({
  locations,
  locationId,
  dropoffSchedule = "",
  loading = false,
  error,
  submitting = false,
  onSelect,
  onScheduleChange,
  onSubmit,
}: StepLocationProps) {
  return (
    <div className="flex min-h-full flex-col justify-between pb-2">
      <div>
        {loading ? (
          <div className="space-y-2.5">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-20 w-full animate-pulse rounded-xl border border-gray-200 bg-gray-100"
              />
            ))}
          </div>
        ) : locations.length === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Belum ada lokasi penyerahan (`dropoff_locations`) yang terdaftar pada campaign ini dari API.
          </div>
        ) : (
          <div className="space-y-2.5">
            {locations.map((location) => {
              const active = locationId === location.id;

              return (
                <button
                  key={location.id}
                  type="button"
                  onClick={() => onSelect(location.id)}
                  aria-pressed={active}
                  className={[
                    "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition",
                    active
                      ? "border-[#07875e] bg-[#07875e]/[0.03]"
                      : "border-gray-200 bg-white hover:border-gray-300",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2",
                      active ? "border-[#07875e]" : "border-gray-300",
                    ].join(" ")}
                  >
                    {active && (
                      <span className="size-2 rounded-full bg-[#07875e]" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-gray-800 sm:text-[13px]">
                      {location.name}
                    </span>
                    <span className="mt-1 block text-[11px] text-gray-500">
                      {location.address}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-gray-500">
                      {location.time}
                    </span>
                  </span>

                  <span className="shrink-0 text-[11px] font-medium text-[#07875e]">
                    {location.distance}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {onScheduleChange && (
          <div className="mt-4">
            <label
              htmlFor="dropoff-schedule"
              className="block text-xs font-semibold text-gray-800"
            >
              Jadwal Penyerahan (Opsional)
            </label>
            <input
              id="dropoff-schedule"
              type="datetime-local"
              value={dropoffSchedule}
              onChange={(e) => onScheduleChange(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs text-gray-800 outline-none transition focus:border-[#07875e]"
            />
          </div>
        )}

        {error && <p className="mt-2.5 text-[11px] text-red-600">{error}</p>}

        <div className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-800 sm:text-[13px]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-4 text-[#07875e]"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v5" strokeLinecap="round" />
              <path d="M12 8h.01" strokeLinecap="round" />
            </svg>
            Catatan penyerahan
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500">
            Pastikan barang sudah dikemas dengan rapi dan sesuai dengan kategori
            yang dipilih. Petugas akan memverifikasi barang melalui kode donasi
            saat penyerahan.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <button
          type="button"
          disabled={submitting}
          onClick={onSubmit}
          className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] disabled:cursor-not-allowed disabled:bg-gray-300 sm:text-sm"
        >
          {submitting ? "Mengirim Donasi..." : "Ajukan Donasi"}
        </button>

        <p className="mt-2.5 text-center text-[10px] leading-relaxed text-gray-400">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
