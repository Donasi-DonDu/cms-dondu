import { Link } from "react-router-dom";

import { Icon } from "@/shared/components/ui/Icon";

const SUMMARY_ROWS = [
  "Verifikasi Email",
  "Verifikasi KTP",
  "Verifikasi Wajah",
  "Data Diri",
  "Rekening Bank Utama",
] as const;

export function FundraiserSuccessStep() {
  return (
    <div className="mx-auto max-w-[680px] py-2 text-center">
      <div className="mx-auto inline-flex size-[84px] items-center justify-center rounded-full bg-[#edf9f6] ring-1 ring-[#06865D]/15">
        <Icon name="progress-check" size={52} className="text-[#06865D]" />
      </div>

      <h1 className="mt-4 text-[20px] font-bold text-[#06865D] sm:text-[22px]">
        Verifikasi Selesai
      </h1>
      <p className="mt-1.5 text-[13.5px] text-black/75 sm:text-[14px]">
        Pengajuan Anda telah menyelesaikan seluruh tahapan verifikasi.
      </p>

      <div className="mt-6 overflow-hidden rounded-[10px] border border-black/25 bg-white text-left">
        <ul className="divide-y divide-black/15">
          {SUMMARY_ROWS.map((label) => (
            <li
              key={label}
              className="flex items-center justify-between gap-4 px-5 py-3.5 text-[13.5px] sm:text-[14px]"
            >
              <span className="font-medium text-black">{label}</span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-[#06865D]">
                <Icon name="shield-check" size={18} />
                <span>Terverifikasi</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 rounded-[10px] border border-black/25 bg-white px-5 py-4 text-left">
        <p className="text-[13.5px] font-semibold text-black sm:text-[14px]">
          Status akun: Penggalang Donasi Sedang di Ajukan
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-black/70 sm:text-[13.5px]">
          Anda sekarang dapat melanjutkan ke proses pembuatan Open Donasi.
          Verifikasi akun dan pembuatan Open Donasi merupakan dua proses yang
          terpisah.
        </p>
      </div>

      <div className="mt-7 flex justify-start">
        <Link
          to="/pengajuan-penggalang-dana"
          className="inline-flex h-[46px] items-center justify-center rounded-[10px] bg-[#06865D] px-8 text-[14px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none"
        >
          Kembali
        </Link>
      </div>
    </div>
  );
}
