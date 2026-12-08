interface LegalHeroProps {
  /** Judul utama banner, mis. "Syarat & Ketentuan". */
  title: string;
  /** Kalimat pendukung di bawah judul. */
  description: string;
}

/**
 * Banner hero halaman legal (Syarat & Ketentuan / Kebijakan Privasi).
 * Mengikuti ekspor Figma: gradasi hijau + pola titik + buletan transparan
 * yang beririsan (kiri-atas, kiri-tengah, kanan-atas, kanan-bawah).
 */
export function LegalHero({ title, description }: LegalHeroProps) {
  return (
    <section
      aria-labelledby="legal-hero-title"
      className="legal-hero-surface relative w-full overflow-hidden text-center text-white"
    >
      {/* Pola titik di atas gradasi */}
      <div
        aria-hidden="true"
        className="legal-hero-dots pointer-events-none absolute inset-0"
      />

      {/* Buletan besar kiri-atas, terpotong tepi kiri layar */}
      <div
        aria-hidden="true"
        className="legal-hero-orb pointer-events-none absolute -top-44 -left-60 size-[34rem] rounded-full bg-white/[0.08] sm:-left-72 sm:size-[44rem]"
      />
      {/* Buletan kiri-tengah, beririsan dengan buletan kiri-atas */}
      <div
        aria-hidden="true"
        className="legal-hero-orb-reverse pointer-events-none absolute top-[42%] -left-4 size-[18rem] rounded-full bg-white/[0.08] sm:left-10 sm:size-[26rem]"
      />
      {/* Buletan kanan-atas */}
      <div
        aria-hidden="true"
        className="legal-hero-orb pointer-events-none absolute -top-28 right-[6%] size-[20rem] rounded-full bg-white/[0.07] sm:-top-36 sm:size-[27rem]"
      />
      {/* Buletan kanan-bawah, terpotong tepi kanan & bawah */}
      <div
        aria-hidden="true"
        className="legal-hero-orb-reverse pointer-events-none absolute -right-24 -bottom-44 size-[28rem] rounded-full bg-white/[0.09] sm:-right-16 sm:size-[36rem]"
      />
      {/* Buletan bawah, menjorok ke tengah */}
      <div
        aria-hidden="true"
        className="legal-hero-orb pointer-events-none absolute -bottom-52 right-[26%] size-[26rem] rounded-full bg-white/[0.06] sm:size-[32rem]"
      />

      <div className="container-x relative z-10 py-14 sm:py-16 lg:py-20">
        <h1
          id="legal-hero-title"
          className="text-[30px] leading-tight font-bold tracking-tight text-white sm:text-[40px] lg:text-[48px]"
        >
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-[40rem] text-[13px] leading-relaxed text-white/85 sm:text-[15px]">
          {description}
        </p>
      </div>
    </section>
  );
}
