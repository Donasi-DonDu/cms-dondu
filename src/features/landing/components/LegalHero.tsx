interface LegalHeroProps {
  /** Judul utama banner, mis. "Syarat & Ketentuan". */
  title: string;
  /** Kalimat pendukung di bawah judul. */
  description: string;
}

/**
 * Banner hero halaman legal (Syarat & Ketentuan / Kebijakan Privasi).
 * Mengikuti ekspor Figma: gradasi hijau + pola titik + empat buletan
 * transparan (2 di kiri, 2 di kanan). Ukuran memakai satuan vw agar rasio
 * lingkaran terhadap lebar banner sama persis dengan Figma di semua layar.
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

      {/* Buletan kiri-atas, terpotong tepi kiri & atas */}
      <div
        aria-hidden="true"
        className="legal-hero-orb pointer-events-none absolute -top-[36%] -left-[9%] size-[clamp(8rem,15vw,15rem)] rounded-full bg-white/[0.08]"
      />
      {/* Buletan kiri-bawah, posisi & ukuran mengikuti Figma */}
      <div
        aria-hidden="true"
        className="legal-hero-orb-reverse pointer-events-none absolute top-[14%] left-[3.6%] size-[clamp(9rem,17vw,17rem)] rounded-full bg-white/[0.08]"
      />
      {/* Buletan kanan-atas, terpotong tepi atas */}
      <div
        aria-hidden="true"
        className="legal-hero-orb pointer-events-none absolute -top-[26%] left-[62%] size-[clamp(6.5rem,13.75vw,14rem)] rounded-full bg-white/[0.08]"
      />
      {/* Buletan kanan-bawah, terpotong tepi kanan & bawah */}
      <div
        aria-hidden="true"
        className="legal-hero-orb-reverse pointer-events-none absolute top-[36%] -right-[4%] size-[clamp(8rem,16vw,16rem)] rounded-full bg-white/[0.08]"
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
