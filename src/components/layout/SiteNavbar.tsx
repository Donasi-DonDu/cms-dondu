import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Icon } from "@/features/landing/components/shared/Icon";
import { logout } from "@/features/auth/api";
import { STORAGE_KEYS } from "@/lib/constants";

/**
 * Navbar tunggal untuk seluruh halaman (landing & katalog).
 *
 * Satu komponen = satu tampilan: ukuran, jarak, dan gaya tombol sama di semua
 * halaman. Perilaku tautan menyesuaikan halaman aktif:
 * - di landing  : tautan antar-section memakai smooth scroll + indikator scroll-spy
 * - di halaman lain: tautan section diarahkan ke "/#section"
 */

interface SiteNavLink {
  label: string
  /** Tujuan bila tautan berpindah halaman. */
  to?: string
  /** Anchor section pada landing. */
  hash?: string
}

const NAV_LINKS: SiteNavLink[] = [
  { label: "Beranda", hash: "#beranda" },
  { label: "Katalog", to: "/katalog" },
  { label: "Cara Berdonasi", hash: "#cara-berdonasi" },
  { label: "Bantuan", hash: "#faq" },
];

const HEADER_OFFSET = 76;
const SCROLL_SETTLE_MS = 160;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToHash(hash: string) {
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";

  if (hash === "#beranda") {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  document.querySelector(hash)?.scrollIntoView({ behavior, block: "start" });
}

interface SiteNavbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  /** Dipanggil saat form pencarian disubmit (mis. scroll ke daftar katalog). */
  onSearchSubmit?: () => void;
  /** Kelas kontainer mengikuti kontainer konten halaman agar tetap sejajar. */
  containerClassName?: string;
}

export function SiteNavbar({
  query,
  onQueryChange,
  onSearchSubmit,
  containerClassName = "site-container",
}: SiteNavbarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isLanding = pathname === "/";

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("#beranda");
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  const [authUser, setAuthUser] = useState<{ name: string } | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? (JSON.parse(raw) as { name: string }) : null;
    } catch {
      return null;
    }
  });

  const listRef = useRef<HTMLUListElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const lockUntil = useRef(0);

  /** Tautan yang sedang aktif: di katalog selalu "Katalog". */
  const activeKey = isLanding ? activeHash : "/katalog";

  const syncActiveLink = useCallback(() => {
    if (!isLanding) {
      setActiveHash("#beranda");
      return;
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

    let current = "#beranda";

    if (atBottom) {
      current = "#faq";
    } else {
      for (const link of NAV_LINKS) {
        const section = link.hash ? document.querySelector(link.hash) : null;
        if (section && section.getBoundingClientRect().top <= HEADER_OFFSET + 80) {
          current = link.hash as string;
        }
      }
    }

    setActiveHash(current);
  }, [isLanding]);

  useEffect(() => {
    let frame = 0;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);

      if (Date.now() < lockUntil.current) {
        lockUntil.current = Date.now() + SCROLL_SETTLE_MS;
        return;
      }

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncActiveLink);
    };

    handleScroll();
    syncActiveLink();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [syncActiveLink]);

  useLayoutEffect(() => {
    const measure = () => {
      const link = linkRefs.current[activeKey];
      if (link) setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
      else setIndicator(null);
    };

    measure();

    const list = listRef.current;
    if (!list) return;

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    void document.fonts?.ready.then(measure);

    return () => observer.disconnect();
  }, [activeKey]);

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    link: SiteNavLink,
  ) => {
    event.preventDefault();
    setIsMenuOpen(false);

    if (link.to) {
      navigate(link.to);
      return;
    }

    if (!isLanding) {
      navigate(`/${link.hash ?? ""}`);
      return;
    }

    lockUntil.current = Date.now() + SCROLL_SETTLE_MS;
    setActiveHash(link.hash as string);
    scrollToHash(link.hash as string);
    window.history.replaceState(null, "", link.hash);
  };

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const openAuth = (mode: "login" | "register") => {
    setIsMenuOpen(false);
    navigate(mode === "login" ? "/login" : "/register");
  };

  const handleLogout = async () => {
    const token = localStorage.getItem(STORAGE_KEYS.token);

    setIsMenuOpen(false);

    try {
      if (token) await logout(token);
    } catch {
      // Sesi tetap dibersihkan lokal meski panggilan ke server gagal.
    } finally {
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.user);
      setAuthUser(null);
      navigate("/");
    }
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsMenuOpen(false);

    if (onSearchSubmit) {
      onSearchSubmit();
      return;
    }

    if (isLanding) {
      scrollToHash("#kampanye");
      return;
    }

    document.getElementById("katalog-donasi")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={[
        "sticky top-0 z-50 bg-shell transition duration-300",
        isScrolled
          ? "border-b border-line shadow-[0_6px_24px_-20px_rgba(6,58,43,0.6)]"
          : "border-b border-transparent",
      ].join(" ")}
    >
      <nav
        className={[containerClassName, "flex h-[68px] items-center"].join(" ")}
        aria-label="Navigasi utama"
      >
        <button
          type="button"
          onClick={() => navigate("/")}
          className="text-[30px] leading-none font-bold tracking-[0.01em] text-brand-500"
          aria-label="Dondu — kembali ke beranda"
        >
          DONDU
        </button>

        <ul
          ref={listRef}
          className="relative ml-[72px] hidden h-full items-center gap-[40px] lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const key = link.to ?? (link.hash as string);

            return (
              <li key={link.label}>
                <a
                  ref={(node) => {
                    linkRefs.current[key] = node;
                  }}
                  href={link.to ?? (link.hash as string)}
                  aria-current={key === activeKey ? "page" : undefined}
                  onClick={(event) => handleNavClick(event, link)}
                  className={[
                    "inline-flex py-2 text-[13px] transition-colors duration-300",
                    key === activeKey
                      ? "font-medium text-brand-600"
                      : "text-muted hover:text-brand-600",
                  ].join(" ")}
                >
                  {link.label}
                </a>
              </li>
            );
          })}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[3px] rounded-full bg-brand-500"
            style={{
              width: indicator?.width ?? 0,
              transform: `translateX(${indicator?.left ?? 0}px)`,
              opacity: indicator ? 1 : 0,
              transition:
                "transform 420ms cubic-bezier(0.22, 0.61, 0.36, 1), width 420ms cubic-bezier(0.22, 0.61, 0.36, 1)",
            }}
          />
        </ul>

        <form role="search" onSubmit={submitSearch} className="relative ml-auto hidden w-[333px] md:block">
          <Icon
            name="search"
            size={14}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Cari Penggalangan"
            aria-label="Cari penggalangan dana"
            className="h-[34px] w-full rounded-full bg-[#f3f3f3] pr-11 pl-10 text-[12.5px] text-ink placeholder:italic placeholder:text-muted/80 focus:outline-none"
          />

          <button
            type="submit"
            aria-label="Cari"
            className="absolute top-1/2 right-1 grid size-[26px] -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          >
            <Icon name="arrow-right" size={13} />
          </button>
        </form>

        <div className="ml-[20px] hidden items-center gap-[20px] lg:flex">
          {authUser ? (
            <>
              <span className="text-[13px] font-medium text-ink">Hai, {authUser.name}</span>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-[34px] items-center justify-center rounded-full border border-brand-500 px-5 text-[12.5px] font-medium text-brand-600 transition hover:bg-brand-50"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="inline-flex h-[34px] min-w-[98px] items-center justify-center rounded-full border border-brand-500 px-5 text-[12.5px] font-medium text-brand-600 transition hover:bg-brand-50"
              >
                Masuk
              </button>

              <button
                type="button"
                onClick={() => openAuth("register")}
                className="inline-flex h-[34px] min-w-[98px] items-center justify-center rounded-full bg-brand-500 px-5 text-[12.5px] font-medium text-white transition hover:bg-brand-600"
              >
                Daftar
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="ml-auto grid size-10 place-items-center rounded-xl border border-line text-ink transition hover:text-brand-600 lg:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="site-mobile-menu"
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <Icon name={isMenuOpen ? "close" : "menu"} size={20} />
        </button>
      </nav>

      {isMenuOpen ? (
        <div id="site-mobile-menu" className="border-t border-line bg-white lg:hidden">
          <div className={[containerClassName, "flex flex-col gap-1 py-4"].join(" ")}>
            <form role="search" onSubmit={submitSearch} className="relative mb-2">
              <Icon
                name="search"
                size={15}
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
              />

              <input
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Cari Penggalangan"
                aria-label="Cari penggalangan dana"
                className="h-11 w-full rounded-full bg-[#f3f3f3] pr-12 pl-10 text-[13px] text-ink placeholder:italic placeholder:text-muted/80 focus:outline-none"
              />

              <button
                type="submit"
                aria-label="Cari"
                className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-white"
              >
                <Icon name="arrow-right" size={14} />
              </button>
            </form>

            {NAV_LINKS.map((link) => {
              const key = link.to ?? (link.hash as string);

              return (
                <a
                  key={link.label}
                  href={link.to ?? (link.hash as string)}
                  onClick={(event) => handleNavClick(event, link)}
                  aria-current={key === activeKey ? "page" : undefined}
                  className={[
                    "rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                    key === activeKey
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink/80 hover:bg-brand-50 hover:text-brand-700",
                  ].join(" ")}
                >
                  {link.label}
                </a>
              );
            })}

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-4">
              {authUser ? (
                <>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-brand-500 text-[13px] font-medium text-brand-600"
                  >
                    Keluar
                  </button>

                  <span className="grid place-items-center text-[13px] font-medium text-ink">
                    Hai, {authUser.name}
                  </span>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-brand-500 text-[13px] font-medium text-brand-600"
                  >
                    Masuk
                  </button>

                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-brand-500 text-[13px] font-medium text-white"
                  >
                    Daftar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
