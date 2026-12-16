import { useNavigate } from "react-router-dom";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";

/**
 * Tujuan tombol "Buka Penggalangan".
 *
 * - Belum pernah daftar (`status === "none"`) → halaman pengajuan penggalang dana.
 * - Sudah daftar (pending/approved/rejected) → seharusnya ke halaman khusus
 *   penggalang yang belum dibuat. Sementara halaman itu belum ada, semua status
 *   diarahkan ke halaman pengajuan agar tombol tetap berfungsi.
 *
 * Saat halaman barunya sudah jadi, cukup tambahkan cabang statusnya di sini.
 */
const FUNDRAISE_CTA_PATH = "/pengajuan-penggalang-dana";

export function FundraiseCtaSection() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-white pt-10 pb-16 sm:pt-14 sm:pb-24">
      {/* Foto lembut di sisi kiri memudar ke putih seperti di Figma */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] lg:block"
      >
        <img
          src="/how-to-donate/donasi-uang.jpg"
          alt=""
          loading="lazy"
          className="size-full object-cover object-left opacity-50"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.45)_45%,#ffffff_88%)]" />
        <div className="absolute inset-x-0 top-0 h-20 bg-linear-to-b from-white to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-white to-transparent" />
      </div>

      <div className="container-x relative">
        <ScrollReveal direction="scale">
          <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(90deg,#05875d_0%,#069c6b_52%,#14c88c_100%)] px-7 py-9 shadow-[0_14px_30px_-18px_rgba(5,135,93,0.45)] sm:px-11 sm:py-11 lg:px-14 lg:py-12">
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center lg:gap-10">
              <div className="max-w-2xl">
                <h2 className="text-[22px] leading-tight font-bold text-white italic sm:text-[28px] lg:text-[31px]">
                  Punya kebutuhan yang ingin dibantu?
                </h2>
                <p className="mt-2.5 max-w-xl text-[12.5px] leading-relaxed text-white/95 sm:text-[13px]">
                  Sampaikan kebutuhanmu melalui Dondu dan mulai proses penggalangan
                  dana setelah akunmu berhasil diverifikasi.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(FUNDRAISE_CTA_PATH)}
                className="group inline-flex h-[46px] shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-white px-6 text-[13px] font-semibold text-[#05875d] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-brand-50 active:scale-[0.98] sm:h-[48px] sm:px-7 sm:text-[13.5px]"
              >
                <img
                  src="/images/dondu-icon.svg"
                  alt=""
                  className="size-4 object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12"
                />
                Buka Penggalangan
              </button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}