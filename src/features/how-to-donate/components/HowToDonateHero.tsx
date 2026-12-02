import { Frame148Mockup } from "@/features/how-to-donate/components/Frame148Mockup";

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function HeroMockupPreview() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative hidden select-none lg:block"
    >
      <div className="how-float-slow w-[560px] -translate-x-24 -translate-y-8 xl:w-[620px] xl:-translate-x-28">
        <div className="rotate-[12.29deg] rounded-[46px] bg-white/12 p-3 shadow-[0_24px_50px_-14px_rgba(0,0,0,0.38)] backdrop-blur-sm">
          <Frame148Mockup className="w-full" />
        </div>
      </div>
    </div>
  );
}

export function HowToDonateHero() {
  return (
    <section
      className="how-hero-surface relative overflow-hidden"
      aria-labelledby="cara-berdonasi-title"
    >
      {/* Titik-titik halus di atas gradasi, mengikuti halaman Bantuan */}
      <div aria-hidden="true" className="how-hero-dots absolute inset-0" />

      {/* Lapisan aksen lingkaran bercahaya seperti di Figma */}
      <div
        aria-hidden="true"
        className="how-float-slow pointer-events-none absolute top-[-6rem] right-[24%] size-[22rem] rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="how-float-reverse pointer-events-none absolute top-[14%] right-[-14rem] size-[36rem] rounded-full bg-white/8"
      />
      <div
        aria-hidden="true"
        className="how-float-slow pointer-events-none absolute bottom-[-6rem] left-[10%] size-[9rem] rounded-full bg-white/10"
      />

      <div className="container-x relative flex min-h-[16.5rem] items-center justify-between gap-8 py-5 sm:min-h-[18rem] sm:py-6 lg:min-h-[19.5rem] lg:py-7">
        <HeroMockupPreview />

        <div className="ml-auto max-w-[38rem] text-left lg:text-right">
          <h1
            id="cara-berdonasi-title"
            className="text-[28px] leading-[1.15] font-semibold text-white sm:text-[36px] lg:text-[42px]"
          >
            Cara Berdonasi di Dondu
          </h1>

          <p className="mt-3 text-[13px] leading-[1.6] text-white/90 sm:text-[14.5px]">
            Berikan bantuan sesuai kebutuhan campaign yang ingin kamu dukung. Pilih donasi
            uang atau barang, ikuti prosesnya, lalu pantau perjalanan bantuanmu melalui
            Dondu.
          </p>

          <div className="mt-5 flex flex-wrap gap-3.5 sm:gap-5 lg:justify-end">
            {/* Tombol Donasi Uang - icon hijau */}
            <button
              type="button"
              onClick={() => scrollToSection("donasi-uang")}
              className="inline-flex h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-white bg-white px-7 text-[14px] font-bold text-brand-500 shadow-card transition duration-300 hover:-translate-y-0.5 hover:bg-brand-50 hover:shadow-lift active:scale-[0.98] sm:h-[52px] sm:w-auto sm:min-w-[196px]"
            >
              <img
                src="/images/dondu-icon.svg"
                alt=""
                aria-hidden="true"
                className="size-4 shrink-0 object-contain"
              />
              Donasi Uang
            </button>

            {/* Tombol Donasi Barang - icon putih */}
            <button
              type="button"
              onClick={() => scrollToSection("donasi-barang")}
              className="inline-flex h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-white bg-transparent px-7 text-[14px] font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-white/12 active:scale-[0.98] sm:h-[52px] sm:w-auto sm:min-w-[196px]"
            >
              <img
                src="/images/donduu-icon.svg"
                alt=""
                aria-hidden="true"
                className="size-4 shrink-0 object-contain"
              />
              Donasi Barang
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}