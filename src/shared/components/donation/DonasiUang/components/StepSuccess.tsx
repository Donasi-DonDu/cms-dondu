import { DISCLAIMER, STEP_TITLES, formatRupiah } from "../data";
import { PaymentLogo } from "./PaymentLogo";

interface StepSuccessProps {
  summaryBankLabel: string;
  /** Logo metode terpilih — tampil di baris "Metode" ringkasan. */
  summaryLogoSrc?: string;
  nominal: number;
  totalAmount?: number;
  transactionCode?: string;
  paidAt?: string;
  onViewHistory: () => void;
}

function formatPaidAt(raw?: string): string {
  if (!raw) return "-";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed) + " WIB";
}

export function StepSuccess({
  summaryBankLabel,
  summaryLogoSrc,
  nominal,
  totalAmount,
  transactionCode,
  paidAt,
  onViewHistory,
}: StepSuccessProps) {
  const resolvedTotal = totalAmount ?? nominal;
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-6 pb-8 pt-4 text-center sm:px-12">
      <div className="w-full max-w-[440px]">
        <h2 className="text-2xl font-bold text-[#07875e] sm:text-[26px]">
          {STEP_TITLES[3].title}
        </h2>

        <p className="mt-2 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
          {STEP_TITLES[3].desc}
        </p>

        <p className="mt-5 text-left text-xs font-medium text-gray-700">
          Ringkasan
        </p>

        <div className="mt-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3.5 text-xs">
          {transactionCode && (
            <div className="mb-2 flex items-center justify-between text-gray-500">
              <span>Kode Transaksi</span>
              <span className="font-semibold text-gray-800">
                {transactionCode}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-gray-500">
            <span>Metode</span>
            <span className="flex items-center gap-2 font-semibold text-gray-800">
              {summaryLogoSrc ? (
                <PaymentLogo src={summaryLogoSrc} alt="" size="summary" />
              ) : null}
              {summaryBankLabel}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-gray-500">
            <span>Nominal</span>
            <span className="font-medium text-gray-800">
              {formatRupiah(nominal)}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-gray-500">
            <span>Pembayaran Berhasil pada</span>
            <span className="font-semibold text-gray-800">
              {formatPaidAt(paidAt)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-3 text-sm font-bold text-gray-900">
            <span>Total</span>
            <span>{formatRupiah(resolvedTotal)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onViewHistory}
          className="mt-5 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
        >
          Lihat Riwayat Donasi
        </button>

        <p className="mt-3 text-[10px] leading-relaxed text-gray-400">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
