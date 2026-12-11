import type { ComponentProps } from "react";
import { Link } from "react-router-dom";

import {
  FOOTER_COLUMNS,
  FOOTER_DESCRIPTION,
  SOCIAL_LINKS,
} from "@/shared/constants/site";
import { Icon } from "@/shared/components/ui/Icon";

const SOCIAL_URLS: Record<string, string> = {
  instagram: "https://www.instagram.com/dondu.peduli?bqrl=dnNraG1zMDB2bHV1",
  tiktok: "https://www.tiktok.com/@dondu.peduli?_r=1&_t=ZS-9C8DftHpsWa",
};

interface SiteFooterProps {
  /** Kelas kontainer mengikuti kontainer konten halaman agar tetap sejajar. */
  containerClassName?: string;
}

/**
 * Footer tunggal untuk seluruh halaman (landing & katalog).
 * Logo DONDU tampil pada bagian brand footer.
 */
export function SiteFooter({
  containerClassName = "site-container",
}: SiteFooterProps) {
  return (
    <footer id="footer" className="relative bg-white">
      <div className={[containerClassName, "pt-[74px]"].join(" ")}>
        <div className="flex flex-wrap justify-between gap-[48px]">
          {/* Brand */}
          <div className="max-w-[430px]">
            <img
              src="/images/dondu-logo-green.png"
              alt="DonDu — Donasi Lebih Mudah, Kebaikan Lebih Luas"
              className="h-auto w-[clamp(220px,22vw,300px)] max-w-full object-contain"
            />

            <p className="mt-[22px] max-w-[470px] text-[11.5px] leading-[1.7] text-ink/70">
              {FOOTER_DESCRIPTION}
            </p>

            {/* Social Media */}
            <ul className="mt-[22px] flex gap-[10px]">
              {SOCIAL_LINKS.map((social) => {
                const key = social.icon.toLowerCase();
                const href = SOCIAL_URLS[key] ?? social.href;

                return (
                  <li key={social.label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={`Dondu di ${social.label}`}
                      className="grid size-[34px] place-items-center rounded-full border border-line text-ink/60 transition hover:border-brand-300 hover:text-brand-600"
                    >
                      <Icon
                        name={social.icon as ComponentProps<typeof Icon>["name"]}
                        size={15}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Footer Links */}
          <div className="flex flex-wrap gap-10 sm:gap-[72px]">
            {FOOTER_COLUMNS.map((column) => (
              <nav
                key={column.title}
                aria-label={column.title}
                className="min-w-[112px]"
              >
                <h2 className="text-[10px] font-semibold tracking-[0.18em] text-brand-700 uppercase">
                  {column.title}
                </h2>

                <ul className="mt-[18px] space-y-[11px]">
                  {column.links.map((link) => (
                    <li key={`${column.title}-${link.label}`}>
                      {link.href.startsWith("/") ? (
                        <Link
                          to={link.href}
                          className="text-[11.5px] text-ink/70 transition hover:text-brand-600"
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className="text-[11.5px] text-ink/70 transition hover:text-brand-600"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Logo Baru DONDU */}
        <div className="mt-[30px] flex items-center justify-end">
          <img
            src="/images/dondu-icon.svg"
            alt="Logo DONDU"
            className="h-6 w-auto object-contain"
          />
        </div>

        {/* Copyright */}
        <div className="mt-[14px] flex items-center justify-between gap-4 border-t border-line py-[16px]">
          <p className="mt-[20px] max-w-[470px] text-[11.5px] leading-[1.8] text-brand-500">
            © 2026 Dondu. Seluruh hak dilindungi undang-undang.
          </p>
        </div>
      </div>
    </footer>
  );
}