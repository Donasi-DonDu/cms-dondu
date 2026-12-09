import { DISCLAIMER, NOMINAL_OPTIONS, formatRupiah } from "../data";
import type { PaymentMethodId, ProviderOption } from "../types";
import { PaymentMethodList } from "./PaymentMethodList";

interface StepAmountProps {
  nominal: number;
  payment: PaymentMethodId;
  providerId: string;
  selectedProvider: ProviderOption | null;
  searchQuery: string;
  isExpanded: boolean;
  filteredProviders: ProviderOption[];
  isAnonymous: boolean;
  message: string;
  submitting?: boolean;
  error?: string | null;
  onNominalChange: (value: number) => void;
  onSelectMethod: (id: PaymentMethodId) => void;
  onSelectProvider: (id: string) => void;
  onSearchChange: (value: string) => void;
  onExpand: () => void;
  onAnonymousChange: (value: boolean) => void;
  onMessageChange: (value: string) => void;
  onContinue: () => void;
}

export function StepAmount({
  nominal,
  payment,
  providerId,
  selectedProvider,
  searchQuery,
  isExpanded,
  filteredProviders,
  isAnonymous,
  message,
  submitting = false,
  error = null,
  onNominalChange,
  onSelectMethod,
  onSelectProvider,
  onSearchChange,
  onExpand,
  onAnonymousChange,
  onMessageChange,
  onContinue,
}: StepAmountProps) {
  return (
    <div className="pb-2">
      {/* Nominal Input */}
      <label
        htmlFor="donasi-nominal"
        className="block text-xs font-medium text-gray-800 sm:text-[13px]"
      >
        Nominal Donasi
      </label>

      <div className="mt-2 flex h-10 items-center rounded-lg border border-gray-300 bg-white px-3 transition focus-within:border-[#07875e]">
        <span className="mr-1.5 text-xs font-medium text-gray-400">Rp</span>
        <input
          id="donasi-nominal"
          type="text"
          inputMode="numeric"
          value={nominal === 0 ? "" : nominal.toLocaleString("id-ID")}
          onChange={(e) => {
            // Biarkan angka saja, maksimal 12 digit (Rp 999.999.999.999),
            // titik pemisah ribuan disisipkan otomatis saat render.
            const digits = e.target.value.replace(/\D/g, "").slice(0, 12);
            if (digits === "") {
              onNominalChange(0);
              return;
            }
            onNominalChange(Number(digits));
          }}
          placeholder="0"
          className="w-full border-none bg-transparent text-xs font-medium text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-0 sm:text-sm"
        />
      </div>

      <p className="mt-1.5 text-[11px] text-gray-400">
        Nominal otomatis dipisah titik setiap tiga angka (contoh: 1.000.000).
      </p>

      {/* Preset Nominal Grid */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {NOMINAL_OPTIONS.map((amount) => {
          const active = nominal === amount;
          return (
            <button
              key={amount}
              type="button"
              onClick={() => onNominalChange(amount)}
              className={[
                "flex h-9 items-center justify-center rounded-lg border text-xs font-medium transition",
                active
                  ? "border-[#07875e] bg-[#07875e]/5 text-[#07875e]"
                  : "border-gray-300 bg-white text-gray-700 hover:border-[#07875e] hover:text-[#07875e]",
              ].join(" ")}
            >
              {formatRupiah(amount)}
            </button>
          );
        })}
      </div>

      {/* Payment Method Header */}
      <p className="mt-5 text-xs font-medium text-gray-800 sm:text-[13px]">
        Pilih Metode Pembayaran
      </p>

      <PaymentMethodList
        payment={payment}
        providerId={providerId}
        selectedProvider={selectedProvider}
        searchQuery={searchQuery}
        isExpanded={isExpanded}
        filteredProviders={filteredProviders}
        onSelectMethod={onSelectMethod}
        onSelectProvider={onSelectProvider}
        onSearchChange={onSearchChange}
        onExpand={onExpand}
      />

      {/* Opsi Anonim & Pesan */}
      <div className="mt-4 space-y-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-gray-700">
          <span>Sembunyikan nama saya (Donasi Anonim)</span>
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => onAnonymousChange(e.target.checked)}
            className="size-4 accent-[#07875e]"
          />
        </label>
        <div>
          <label
            htmlFor="donasi-pesan"
            className="block text-[11px] font-medium text-gray-600"
          >
            Doa atau Pesan (Opsional)
          </label>
          <input
            id="donasi-pesan"
            type="text"
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Semoga membantu..."
            className="mt-1 h-9 w-full rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
          />
        </div>
      </div>

      {/* Summary Box */}
      <div className="mt-4 rounded-xl bg-[#eaf8f3] px-4 py-3.5">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Donasi</span>
          <span className="font-medium text-gray-800">
            {formatRupiah(nominal)}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
          <span>Biaya Layanan</span>
          <span className="font-medium text-gray-800">Rp 0</span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-gray-300/80 pt-3 text-sm font-bold text-gray-900">
          <span>Total</span>
          <span>{formatRupiah(nominal)}</span>
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}

      {/* CTA Button */}
      <button
        type="button"
        disabled={submitting}
        onClick={onContinue}
        className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] disabled:cursor-not-allowed disabled:bg-gray-300 sm:text-sm"
      >
        {submitting ? "Memproses..." : "Lanjutkan Pembayaran"}
      </button>

      <p className="mt-2.5 text-center text-[10px] leading-relaxed text-gray-400">
        {DISCLAIMER}
      </p>
    </div>
  );
}
