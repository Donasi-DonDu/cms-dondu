import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ButtonLink } from "@/shared/components/ui/Button";
import { buttonClass } from "@/shared/components/ui/buttonStyles";
import { searchCampaigns } from "@/features/catalog/api/campaignsApi";
import type { CatalogItem } from "@/features/catalog/types";
import { waitMinSkeletonDuration } from "@/shared/utils/skeletonDelay";

interface HeroSlide {
  id: string;
  image: string;
  imageAlt: string;
  tags: string[];
  title: string[];
  paragraphs: string[];
}

const AUTOPLAY_MS = 7000;
const HERO_SLIDE_LIMIT = 4;

function mapCampaignToSlide(campaign: CatalogItem): HeroSlide {
  const titleWords = campaign.title.split(" ");
  const midPoint = Math.ceil(titleWords.length / 2);
  const titleLine1 = titleWords.slice(0, midPoint).join(" ");
  const titleLine2 = titleWords.slice(midPoint).join(" ");

  const paragraph1 = campaign.excerpt || "";
  const paragraph2 = campaign.category
    ? `Campaign ini bertujuan mengumpulkan dana untuk ${campaign.category.toLowerCase()}${
        campaign.location ? ` di ${campaign.location}` : ""
      }.`
    : "";

  return {
    id: campaign.id,
    image: campaign.image || "",
    imageAlt: campaign.imageAlt || campaign.title,
    tags: campaign.tags.length > 0 ? campaign.tags.slice(0, 2) : campaign.category ? [campaign.category] : [],
    title: titleLine2 ? [titleLine1, titleLine2] : [titleLine1],
    paragraphs: [paragraph1, paragraph2].filter(Boolean),
  };
}

export function HeroSection() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasSwitchedSlide, setHasSwitchedSlide] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  // Fetch campaigns from API on mount
  useEffect(() => {
    const controller = new AbortController();
    const startedAt = Date.now();

    const fetchHeroCampaigns = async () => {
      try {
        const result = await searchCampaigns({
          perPage: HERO_SLIDE_LIMIT,
          status: "active",
          signal: controller.signal,
        });

        if (!controller.signal.aborted && !result.fromFallback) {
          const mappedSlides = result.items
            .slice(0, HERO_SLIDE_LIMIT)
            .map((campaign) => mapCampaignToSlide(campaign));
          setSlides(mappedSlides);
        }
      } catch {
        if (!controller.signal.aborted) {
          setSlides([]);
        }
      } finally {
        await waitMinSkeletonDuration(startedAt, undefined, controller.signal);
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchHeroCampaigns();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onChange = (event: MediaQueryListEvent) =>
      setReduceMotion(event.matches);

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (isPaused || reduceMotion || isLoading || slides.length < 2) return;

    const timer = window.setInterval(() => {
      setHasSwitchedSlide(true);
      setActiveIndex((index) => (index + 1) % slides.length);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, reduceMotion, isLoading, slides.length]);

  const selectSlide = (index: number) => {
    if (index === activeIndex) return;
    setHasSwitchedSlide(true);
    setActiveIndex(index);
  };

  if (isLoading) {
    return (
      <section
        id="beranda"
        className="relative scroll-mt-0 overflow-hidden bg-[#f3f5f4]"
        role="status"
        aria-label="Memuat kampanye unggulan"
      >
        <div className="container-x flex min-h-[32rem] flex-col justify-center py-16 sm:min-h-[36rem] lg:min-h-[36.75rem] lg:py-20">
          <div className="max-w-3xl">
            <div className="flex gap-2">
              <div className="h-7 w-28 rounded-full skeleton-shimmer" />
              <div className="h-7 w-24 rounded-full skeleton-shimmer" />
            </div>
            <div className="mt-5 h-10 w-4/5 rounded-full skeleton-shimmer" />
            <div className="mt-3 h-10 w-3/5 rounded-full skeleton-shimmer" />
            <div className="mt-6 space-y-2.5 max-w-[34rem]">
              <div className="h-3.5 w-full rounded-full skeleton-shimmer" />
              <div className="h-3.5 w-5/6 rounded-full skeleton-shimmer" />
              <div className="h-3.5 w-2/3 rounded-full skeleton-shimmer" />
            </div>
            <div className="mt-8 flex gap-3">
              <div className="h-12 w-44 rounded-full skeleton-shimmer" />
              <div className="h-12 w-40 rounded-full skeleton-shimmer" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const slide = slides[activeIndex];

  if (!slide) {
    return (
      <section
        id="beranda"
        className="landing-home-hero relative scroll-mt-0 overflow-hidden bg-brand-900"
      >
        <div
          aria-hidden="true"
          className="landing-home-hero-overlay absolute inset-0"
        />
        <div className="container-x relative z-10 flex min-h-[28rem] flex-col justify-center py-16 sm:min-h-[32rem]">
          <div className="max-w-2xl">
            <h1 className="text-[28px] leading-[1.2] font-semibold text-white sm:text-[34px] lg:text-[40px]">
              Donasi Lebih Mudah, Kebaikan Lebih Luas
            </h1>
            <p className="mt-4 text-[13px] leading-relaxed text-white/85">
              Temukan penggalangan dana aktif dan salurkan bantuan uang maupun barang secara transparan melalui DonDu.
            </p>
            <div className="mt-7">
              <ButtonLink href="#kampanye" variant="white" size="lg" className="px-7 py-3.5">
                Lihat Campaign
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="beranda"
      className="landing-home-hero relative scroll-mt-0 overflow-hidden bg-brand-900"
      style={{ animation: "skeletonContentIn 480ms cubic-bezier(0.22, 1, 0.36, 1)" }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Kampanye unggulan"
    >
      {/* Background gambar campaign */}
      {slides.map((item, index) =>
        item.image ? (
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
        ) : null,
      )}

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
            {slide.title[1] ? (
              <>
                <br className="hidden sm:block" /> {slide.title[1]}
              </>
            ) : null}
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
            <Link
              to={`/katalog/${slide.id}?donasi=1`}
              className={buttonClass(
                "white",
                "lg",
                "group px-7 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
              )}
            >
              <img
                src="/images/dondu-icon.svg"
                alt=""
                className="size-4 object-contain transition-transform duration-200 group-hover:scale-110"
              />
              Donasi Sekarang
            </Link>

            <Link
              to={`/katalog/${slide.id}`}
              className={buttonClass(
                "hero",
                "lg",
                "px-7 py-3.5 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
              )}
            >
              Baca Selengkapnya
            </Link>
          </div>
        </div>
      </div>

      {/* Indikator slider */}
      <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-2">
        {slides.map((item, index) => (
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