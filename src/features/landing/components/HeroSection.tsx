import { useEffect, useState } from "react";
import { ButtonLink } from "@/shared/components/ui/Button";

interface HeroSlide {
  id: string;
  image: string;
  imageAlt: string;
  tags: string[];
  title: string[];
  paragraphs: string[];
}

const SLIDES: HeroSlide[] = [
  {
    id: "karhutla",
    image: "/landing/karhutla.jpg",
    imageAlt: "Kebakaran hutan dan lahan gambut terlihat dari udara dengan asap tebal",
    tags: ["Bencana Alam", "Kebakaran Hutan"],
    title: ["Di Saat Karhutla Membutuhkan,", "Bantuan Kita Menjadi Harapan"],
    paragraphs: [
      "Karhutla sedang berada dalam kondisi yang membutuhkan perhatian dan bantuan dari berbagai pihak. Di sejumlah posko, kebutuhan masih terus bertambah dan belum seluruhnya dapat terpenuhi.",
      "Mari berikan dukungan untuk membantu memenuhi kebutuhan di sejumlah posko Karhutla. Donasi dapat diberikan dalam bentuk uang maupun barang sesuai dengan kebutuhan yang tersedia.",
    ],
  },
  {
    id: "banjir",
    image: "/landing/flood.jpg",
    imageAlt: "Permukiman warga terendam banjir",
    tags: ["Bencana Alam", "Banjir"],
    title: ["Saat Air Belum Surut,", "Bantuan Masih Sangat Dibutuhkan"],
    paragraphs: [
      "Ratusan keluarga di Demak masih bertahan di pengungsian setelah banjir merendam rumah mereka. Kebutuhan dapur umum, air bersih, dan perlengkapan tidur terus bertambah setiap hari.",
      "Dukunganmu membantu penggalang menyediakan kebutuhan dasar bagi keluarga yang belum bisa kembali ke rumah.",
    ],
  },
  {
    id: "aisyah",
    image: "/landing/medical.jpg",
    imageAlt: "Petugas kesehatan memeriksa pasien di posko layanan",
    tags: ["Kesehatan", "Anak"],
    title: ["Satu Operasi,", "Satu Harapan untuk Aisyah"],
    paragraphs: [
      "Aisyah baru berusia 7 tahun dan harus segera menjalani operasi jantung. Keluarga sudah mengupayakan segala hal, tetapi biaya tindakan dan perawatan masih jauh dari cukup.",
      "Donasi yang kamu berikan akan digunakan untuk biaya operasi dan pemulihan Aisyah, dengan laporan yang bisa dipantau.",
    ],
  },
  {
    id: "beasiswa",
    image: "/landing/school.jpg",
    imageAlt: "Anak-anak sekolah membawa buku di halaman sekolah",
    tags: ["Pendidikan", "Beasiswa"],
    title: ["Sekolah Mereka Berhenti,", "Mimpi Mereka Jangan"],
    paragraphs: [
      "Banyak anak di distrik terpencil Papua harus berhenti sekolah karena jarak dan biaya. Program beasiswa ini menanggung seragam, buku, dan biaya asrama selama satu tahun penuh.",
      "Bersama, kita bisa membuat 120 anak kembali duduk di kelas tanpa harus memikirkan biaya.",
    ],
  },
];

const AUTOPLAY_MS = 7000;

export function HeroSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasSwitchedSlide, setHasSwitchedSlide] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onChange = (event: MediaQueryListEvent) =>
      setReduceMotion(event.matches);

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (isPaused || reduceMotion) return;

    const timer = window.setInterval(() => {
      setHasSwitchedSlide(true);
      setActiveIndex((index) => (index + 1) % SLIDES.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, reduceMotion]);

  const selectSlide = (index: number) => {
    if (index === activeIndex) return;
    setHasSwitchedSlide(true);
    setActiveIndex(index);
  };

  const slide = SLIDES[activeIndex];

  return (
    <section
      id="beranda"
      className="landing-home-hero relative scroll-mt-0 overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Kampanye unggulan"
    >
      {/* Background gambar campaign */}
      {SLIDES.map((item, index) => (
        <img
          key={item.id}
          src={item.image}
          alt={index === activeIndex ? item.imageAlt : ""}
          aria-hidden={index !== activeIndex}
          fetchPriority={index === 0 ? "high" : "auto"}
          className={[
            "absolute inset-0 size-full object-cover transition-opacity duration-700",
            index === activeIndex
              ? "landing-hero-ken-burns opacity-100"
              : "opacity-0",
          ].join(" ")}
        />
      ))}

      {/* Overlay hijau mengikuti hero halaman Bantuan */}
      <div
        aria-hidden="true"
        className="landing-home-hero-overlay absolute inset-0"
      />

      {/* Konten hero */}
      <div className="container-x relative z-10 flex min-h-[32rem] flex-col justify-center py-16 sm:min-h-[36rem] lg:min-h-[36.75rem] lg:py-20">
        <div
          key={slide.id}
          className={[
            "max-w-3xl",
            hasSwitchedSlide ? "animate-rise" : "",
          ].join(" ")}
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="flex flex-wrap gap-2" aria-label="Kategori campaign">
            {slide.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/40 bg-white/10 px-3.5 py-1.5 text-[10.5px] font-light text-white/95 backdrop-blur-sm transition duration-200 hover:border-white/80 hover:bg-white/20"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mt-5 max-w-3xl text-[28px] leading-[1.2] font-semibold text-white sm:text-[34px] lg:text-[40px]">
            {slide.title[0]}
            <br className="hidden sm:block" /> {slide.title[1]}
          </h1>

          <div className="mt-5 max-w-[34rem] space-y-3">
            {slide.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-[12px] leading-relaxed text-white/90 sm:text-[13px]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink
              href="#kampanye"
              variant="white"
              size="lg"
              className="group px-7 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              <img
                src="/images/dondu-icon.svg"
                alt=""
                className="size-4 object-contain transition-transform duration-200 group-hover:scale-110"
              />
              Donasi Sekarang
            </ButtonLink>

            <ButtonLink
              href="#kampanye"
              variant="hero"
              size="lg"
              className="px-7 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
            >
              Baca Selengkapnya
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Indikator slider */}
      <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-2">
        {SLIDES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Tampilkan slide ${index + 1}: ${item.title.join(" ")}`}
            aria-current={index === activeIndex}
            onClick={() => selectSlide(index)}
            className={[
              "h-1.5 cursor-pointer rounded-full transition-all duration-300 ease-out",
              index === activeIndex
                ? "w-10 bg-white"
                : "w-5 bg-white/45 hover:w-7 hover:bg-white/75",
            ].join(" ")}
          />
        ))}
      </div>
    </section>
  );
}