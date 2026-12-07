import { DISCLAIMER, STEP_TITLES, TIMELINE_STEPS } from "../data";
import type { DonationSummary } from "../types";
import { DonationQrCode } from "./DonationQrCode";

type SuccessView = "qr" | "detail";

interface StepSuccessProps {
  donationCode: string;
  donationStatus?: string;
  submittedAt: string;
  successView: SuccessView;
  showQr: boolean;
  copied: boolean;
  loadingDetail?: boolean;
  detailError?: string;
  summary: DonationSummary;
  onCopyCode: () => void;
  onShowDetail: () => void;
  onToggleQr: () => void;
  onViewHistory: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  scheduled: "Dijadwalkan",
  waiting_delivery: "Menunggu Penyerahan",
  received: "Barang Diterima",
  in_distribution: "Sedang Disalurkan",
  distributed: "Telah Disalurkan",
  cancelled: "Dibatalkan",
};

const STATUS_STEP_INDEX: Record<string, number> = {
  scheduled: 0,
  waiting_delivery: 1,
  received: 2,
  in_distribution: 3,
  distributed: 3,
};

export function StepSuccess({
  donationCode,
  donationStatus = "scheduled",
  submittedAt,
  successView,
  showQr,
  copied,
  loadingDetail = false,
  detailError = "",
  summary,
  onCopyCode,
  onShowDetail,
  onToggleQr,
  onViewHistory,
}: StepSuccessProps) {
  const statusLabel = STATUS_LABELS[donationStatus] ?? "Menunggu Penyerahan";
  const activeStepIndex = STATUS_STEP_INDEX[donationStatus] ?? 0;

  const timeline = TIMELINE_STEPS.map((item, index) => ({
    ...item,
    time:
      index === 0
        ? submittedAt || "-"
        : index <= activeStepIndex
          ? "Selesai"
          : "Menunggu proses",
    active: index === activeStepIndex,
  }));

  const ringkasanBox = (
    <div className="mt-4 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3.5 text-xs">
      <div className="flex items-center justify-between text-gray-500">
        <span>Barang</span>
        <span className="font-semibold text-gray-800">{summary.barang}</span>
      </div>

      <div className="mt-2 flex items-center justify-between text-gray-500">
        <span>Jumlah</span>
        <span className="font-medium text-gray-800">{summary.jumlah}</span>
      </div>

      <div className="mt-2 flex items-center justify-between text-gray-500">
        <span>Lokasi</span>
        <span className="text-right font-semibold text-gray-800">
          {summary.lokasi}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between text-gray-500">
        <span>Status</span>
        <span className="font-semibold text-[#b45309]">
          {statusLabel}
        </span>
      </div>
    </div>
  );

  const kodeDonasiBox = (
    <div className="mt-5 rounded-xl border border-dashed border-[#07875e]/45 bg-[#eaf8f3]/70 px-4 py-3.5">
      <p className="text-[11px] text-gray-500">Kode Donasi</p>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg font-bold tracking-wide text-gray-900 sm:text-xl">
          {donationCode}
        </p>

        <button
          type="button"
          onClick={onCopyCode}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[#07875e]/40 bg-white px-3 text-[11px] font-semibold text-[#07875e] transition hover:bg-[#eaf8f3]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="size-3.5"
            aria-hidden="true"
          >
            <rect x="9" y="9" width="12" height="12" rx="2" />
            <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
          </svg>
          {copied ? "Tersalin" : "Salin Kode"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-8 pt-4 sm:px-12">
      <div className="mx-auto w-full max-w-[540px]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#07875e] sm:text-[26px]">
            {STEP_TITLES[4].title}
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
            {successView === "qr"
              ? "Terima kasih. Pengajuan donasi barang kamu tercatat dan sedang menunggu penyerahan ke lokasi yang dipilih."
              : "Pantau proses penyerahan barang kamu melalui status di bawah ini."}
          </p>
        </div>

        {kodeDonasiBox}

        {successView === "qr" ? (
          <>
            {/* STATE A: QR */}
            <div className="mt-5 flex justify-center">
              <div className="grid size-48 place-items-center rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:size-56">
                <DonationQrCode className="size-full text-gray-900" />
              </div>
            </div>

            <p className="mt-4 text-center text-xs leading-relaxed text-gray-600 sm:text-[13px]">
              Tunjukkan QR atau kode donasi di atas kepada petugas saat
              menyerahkan barang ke lokasi penyerahan yang telah dipilih.
            </p>

            <p className="mt-5 text-left text-xs font-medium text-gray-700">
              Ringkasan
            </p>

            {ringkasanBox}

            <div className="mt-4 rounded-xl border border-[#07875e]/25 bg-[#eaf8f3]/60 px-4 py-3">
              <p className="text-[11px] leading-relaxed text-[#07875e]">
                QR dan kode donasi tetap dapat dilihat kembali melalui menu
                Riwayat Donasi.
              </p>
            </div>

            <button
              type="button"
              onClick={onShowDetail}
              className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
            >
              Lihat Detail Penyerahan
            </button>
          </>
        ) : (
          <>
            {/* STATE B: STATUS PENYERAHAN */}
            <div className="mt-5 rounded-xl border border-gray-200 bg-white px-4 py-4">
              {loadingDetail && (
                <p className="mb-2 text-[11px] text-gray-500">
                  Memuat status terbaru dari server...
                </p>
              )}
              {detailError && (
                <p className="mb-2 text-[11px] text-red-600">{detailError}</p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-gray-500">Status saat ini</p>
                  <p className="mt-0.5 text-xs font-semibold text-[#b45309] sm:text-[13px]">
                    {statusLabel}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onToggleQr}
                  className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-gray-300 bg-white px-3 text-[11px] font-semibold text-gray-700 transition hover:border-[#07875e] hover:text-[#07875e]"
                >
                  {showQr ? "Sembunyikan QR" : "Tampilkan QR"}
                </button>
              </div>

              {showQr && (
                <div className="mt-3 flex flex-col items-center rounded-xl bg-[#eaf8f3] px-4 py-4">
                  <p className="text-[11px] font-semibold text-[#07875e]">
                    QR Kode Donasi
                  </p>

                  <div className="mt-2.5 grid size-36 place-items-center rounded-xl border border-gray-200 bg-white p-3">
                    <DonationQrCode className="size-full text-gray-900" />
                  </div>

                  <p className="mt-2.5 text-center text-[11px] leading-relaxed text-gray-600">
                    Tunjukkan QR ini kepada petugas saat menyerahkan barang.
                  </p>
                </div>
              )}

              <div className="mt-4">
                {timeline.map((item, index) => (
                  <div
                    key={item.title}
                    className="relative flex gap-3 pb-4 last:pb-0"
                  >
                    {index < timeline.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[7px] top-4 h-full w-px bg-gray-200"
                      />
                    )}

                    <span
                      className={[
                        "relative z-10 mt-0.5 grid size-4 shrink-0 place-items-center rounded-full",
                        item.active
                          ? "bg-amber-500"
                          : "border border-gray-300 bg-white",
                      ].join(" ")}
                    >
                      {item.active && (
                        <span className="size-1.5 rounded-full bg-white" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p
                        className={[
                          "text-xs font-semibold sm:text-[13px]",
                          item.active ? "text-[#b45309]" : "text-gray-800",
                        ].join(" ")}
                      >
                        {index + 1}. {item.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {item.time}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-5 text-left text-xs font-medium text-gray-700">
              Ringkasan
            </p>

            {ringkasanBox}

            <div className="mt-4 rounded-xl border border-[#07875e]/25 bg-[#eaf8f3]/60 px-4 py-3">
              <p className="text-[11px] font-semibold text-[#07875e]">
                Selanjutnya:
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-600">
                Bawa barang ke lokasi penyerahan yang telah dipilih dan
                tunjukkan kode donasi kepada petugas.
              </p>
            </div>

            <button
              type="button"
              onClick={onViewHistory}
              className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
            >
              Lihat Riwayat Donasi
            </button>
          </>
        )}

        <p className="mt-3 text-center text-[10px] leading-relaxed text-gray-400">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
