import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { NAV_LINKS } from "@/features/landing/data/site";
import type { AuthMode } from "@/features/landing/types";
import { Button } from "@/features/landing/components/shared/Button";
import { Icon } from "@/features/landing/components/shared/Icon";
import { Logo } from "@/features/landing/components/shared/Logo";

interface NavbarProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export function Navbar({ query, onQueryChange }: NavbarProps) {
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsMenuOpen(false);

    document.querySelector("#kampanye")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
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

        <ul className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link, index) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={index === 0 ? "page" : undefined}
                className={[
                  "relative inline-flex py-2 text-[13px] transition",
                  index === 0
                    ? "font-medium text-brand-600 after:absolute after:inset-x-0 after:-bottom-[18px] after:h-[3px] after:rounded-full after:bg-brand-500"
                    : "text-muted hover:text-brand-600",
                ].join(" ")}
              >
                {link.label}
              </a>
            </li>
          ))}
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
                onClick={() => setIsMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-[13px] font-medium text-ink/80 transition hover:bg-brand-50 hover:text-brand-700"
              >
                {link.label}
              </a>
            ))}

            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line pt-4">
              <Button variant="outlineBrand" onClick={() => openAuth("login")}>
                Masuk
              </Button>

              <Button onClick={() => openAuth("register")}>Daftar</Button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
