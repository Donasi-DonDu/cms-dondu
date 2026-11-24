import { useNavigate } from "react-router-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";

import { NAV_LINKS } from "@/features/landing/data/site";
import type { AuthMode } from "@/features/landing/types";
import { Button } from "@/features/landing/components/shared/Button";
import { Icon } from "@/features/landing/components/shared/Icon";
import { Logo } from "@/features/landing/components/shared/Logo";
import { logout } from "@/features/auth/api";
import { STORAGE_KEYS } from "@/lib/constants";

const HEADER_OFFSET = 96;
const SCROLL_SETTLE_MS = 160;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function scrollToHash(href: string) {
  const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";

  if (href === "#beranda") {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  document.querySelector(href)?.scrollIntoView({ behavior, block: "start" });
}

interface NavbarProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export function Navbar({ query, onQueryChange }: NavbarProps) {
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState(NAV_LINKS[0].href);
   const [indicator, setIndicator] = useState<{
    left: number;
    width: number;
  } | null>(null);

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

  const syncActiveLink = useCallback(() => {
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;
    let current = NAV_LINKS[0].href;

    if (atBottom) {
      current = NAV_LINKS[NAV_LINKS.length - 1].href;
    } else {
      for (const link of NAV_LINKS) {
        const section = document.querySelector(link.href);
        if (
          section &&
          section.getBoundingClientRect().top <= HEADER_OFFSET + 80
        ) {
          current = link.href;
        }
      }
    }

    setActiveHref(current);
  }, []);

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

    frame = requestAnimationFrame(handleScroll);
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
      const link = linkRefs.current[activeHref];
      if (link)
        setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
    };

    measure();

    const list = listRef.current;
    if (!list) return;

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    void document.fonts?.ready.then(measure);

    return () => observer.disconnect();
  }, [activeHref]);

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();

    flushSync(() => {
      setIsMenuOpen(false);
      setActiveHref(href);
    });

    lockUntil.current = Date.now() + SCROLL_SETTLE_MS;
    scrollToHash(href);
    window.history.replaceState(null, "", href);
  };

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

 const openAuth = (mode: AuthMode) => {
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
    scrollToHash("#kampanye");
  };

  return (
    <header
      className={[
        "sticky top-0 z-50 border-b bg-white transition duration-300",
        isScrolled
          ? "border-line shadow-[0_6px_24px_-20px_rgba(6,58,43,0.6)]"
          : "border-transparent",
      ].join(" ")}
    >
      <nav
        className="container-x flex h-[68px] items-center gap-6 lg:h-[80px] lg:gap-10"
        aria-label="Navigasi utama"
      >
        <Logo size="md" />

        <ul
          ref={listRef}
          className="relative hidden h-full items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = link.href === activeHref;

            return (
              <li key={link.href}>
                <a
                  ref={(node) => {
                    linkRefs.current[link.href] = node;
                  }}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) => handleNavClick(event, link.href)}
                  className={[
                    "inline-flex py-2 text-[13px] transition-colors duration-300",
                    isActive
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
              transition: indicator
                ? "transform 420ms cubic-bezier(0.22, 0.61, 0.36, 1), width 420ms cubic-bezier(0.22, 0.61, 0.36, 1)"
                : "none",
            }}
          />
        </ul>

        <form
          role="search"
          onSubmit={submitSearch}
          className="relative ml-auto hidden max-w-[300px] flex-1 md:block"
        >
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Cari Penggalangan"
            aria-label="Cari penggalangan dana"
            className="h-11 w-full rounded-full bg-soft pr-14 pl-11 text-[12.5px] text-ink placeholder:italic placeholder:text-muted/80 focus:outline-none"
          />

          <button
            type="submit"
            aria-label="Cari"
            className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600"
          >
            <Icon name="arrow-right" size={15} />
          </button>
        </form>

                <div className="hidden items-center gap-3 lg:flex">
          {authUser ? (
            <>
              <span className="text-[13px] font-medium text-ink">
                Hai, {authUser.name}
              </span>

              <Button variant="outlineBrand" size="md" onClick={handleLogout}>
                Keluar
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outlineBrand"
                size="md"
                onClick={() => openAuth("login")}
              >
                Masuk
              </Button>

              <Button size="md" onClick={() => openAuth("register")}>
                Daftar
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="ml-auto grid size-10 place-items-center rounded-xl border border-line text-ink transition hover:text-brand-600 lg:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="landing-mobile-menu"
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <Icon name={isMenuOpen ? "close" : "menu"} size={20} />
        </button>
      </nav>

      {isMenuOpen ? (
        <div
          id="landing-mobile-menu"
          className="border-t border-line bg-white lg:hidden"
        >
          <div className="container-x flex flex-col gap-1 py-4">
            <form
              role="search"
              onSubmit={submitSearch}
              className="relative mb-2"
            >
              <Icon
                name="search"
                size={16}
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
              />

              <input
                type="search"
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Cari Penggalangan"
                aria-label="Cari penggalangan dana"
                className="h-11 w-full rounded-full bg-soft pr-14 pl-11 text-[13px] text-ink placeholder:italic placeholder:text-muted/80 focus:outline-none"
              />

              <button
                type="submit"
                aria-label="Cari"
                className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-white"
              >
                <Icon name="arrow-right" size={15} />
              </button>
            </form>

            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link.href)}
                aria-current={link.href === activeHref ? "page" : undefined}
                className={[
                  "rounded-xl px-3 py-2.5 text-[13px] font-medium transition",
                  link.href === activeHref
                    ? "bg-brand-50 text-brand-700"
                    : "text-ink/80 hover:bg-brand-50 hover:text-brand-700",
                ].join(" ")}
              >
                {link.label}
              </a>
            ))}

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-4">
              {authUser ? (
                <>
                  <Button variant="outlineBrand" onClick={handleLogout}>
                    Keluar
                  </Button>

                  <span className="grid place-items-center text-[13px] font-medium text-ink">
                    Hai, {authUser.name}
                  </span>
                </>
              ) : (
                <>
                  <Button
                    variant="outlineBrand"
                    onClick={() => openAuth("login")}
                  >
                    Masuk
                  </Button>

                  <Button onClick={() => openAuth("register")}>Daftar</Button>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
