import { QR_PATTERN_PATH } from "../../qrPattern";

export function QrisCodeBox() {
  return (
    <div className="flex flex-col items-center rounded-xl bg-[#eaf8f3] px-4 py-5">
      <div className="grid size-44 place-items-center rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
        <svg
          viewBox="0 0 100 100"
          className="size-full text-gray-900"
          fill="currentColor"
        >
          <path d={QR_PATTERN_PATH} />
        </svg>
      </div>
      <p className="mt-3 text-center text-[11px] font-medium text-[#07875e]">
        Silakan selesaikan pembayaran pada kanal yang dipilih.
      </p>
    </div>
  );
}
