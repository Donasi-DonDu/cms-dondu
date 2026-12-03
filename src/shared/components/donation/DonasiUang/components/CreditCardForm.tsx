import type { CardFields } from "../types";

interface CreditCardFormProps {
  card: CardFields;
  onChange: (key: keyof CardFields, value: string) => void;
}

export function CreditCardForm({ card, onChange }: CreditCardFormProps) {
  return (
    <div className="space-y-3">
      <div>
        <label className="block text-[11px] font-medium text-gray-700">
          Nomor Kartu
        </label>
        <div className="relative mt-1.5 flex items-center">
          <input
            type="text"
            inputMode="numeric"
            value={card.number}
            onChange={(e) => onChange("number", e.target.value)}
            placeholder="Masukkan nomor kartu"
            className="h-9 w-full rounded-md border border-gray-200 bg-white pl-3 pr-9 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
          />
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="pointer-events-none absolute right-2.5 size-4 text-gray-500"
          >
            <path d="M14.5 4h-5L7.6 6.2H4a2 2 0 0 0-2 2v9.8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8.2a2 2 0 0 0-2-2h-3.6L14.5 4Z" />
            <circle cx="12" cy="13" r="3" />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-gray-700">
            Tanggal Kadaluwarsa
          </label>
          <input
            type="text"
            value={card.expiry}
            onChange={(e) => onChange("expiry", e.target.value)}
            placeholder="MM/YY"
            className="mt-1.5 h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-gray-700">
            Kode Keamanan
          </label>
          <input
            type="text"
            value={card.cvv}
            onChange={(e) => onChange("cvv", e.target.value)}
            placeholder="CVV/CVC"
            className="mt-1.5 h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-gray-700">
          Nama Pemilik Kartu
        </label>
        <input
          type="text"
          value={card.holder}
          onChange={(e) => onChange("holder", e.target.value)}
          placeholder="Nama Lengkap"
          className="mt-1.5 h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none"
        />
      </div>
    </div>
  );
}
