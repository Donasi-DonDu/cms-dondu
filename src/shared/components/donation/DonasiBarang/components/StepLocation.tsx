import { DISCLAIMER, HANDOVER_LOCATIONS } from "../data";
import type { HandoverLocation } from "../types";

interface StepLocationProps {
  locations?: HandoverLocation[];
  locationId: string;
  error: string;
  submitting?: boolean;
  onSelect: (id: string) => void;
  onSubmit: () => void;
}

export function StepLocation({
  locations = HANDOVER_LOCATIONS,
  locationId,
  error,
  submitting = false,
  onSelect,
  onSubmit,
}: StepLocationProps) {
  return (
    <div className="flex min-h-full flex-col justify-between pb-2">
      <div>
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
