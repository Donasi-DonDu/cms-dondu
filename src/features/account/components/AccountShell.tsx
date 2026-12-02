import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";

import "@/styles/landing.css";
import "@/features/account/styles/account.css";

import { SiteFooter } from "@/app/layouts/SiteFooter";
import { SiteNavbar } from "@/app/layouts/SiteNavbar";
import { Icon } from "@/shared/components/ui/Icon";
import { isUserAuthenticated } from "@/shared/lib/auth";
import type { IconName } from "@/shared/types";

export interface AccountNavItem {
  id:
    | "profile"
    | "history"
    | "saved"
    | "fundraiser"
    | "notifications"
    | "settings";
  label: string;
  to: string;
  icon: IconName;
}

const ACCOUNT_SIDEBAR_ITEMS: AccountNavItem[] = [
  {
    id: "profile",
    label: "Profile Anda",
    to: "/profil",
    icon: "user-circle",
  },
  {
    id: "history",
    label: "Riwayat Donasi",
    to: "/riwayat-donasi",
    icon: "history",
  },
  {
    id: "saved",
    label: "Donasi Tersimpan",
    to: "/donasi-tersimpan",
    icon: "bookmark",
  },
  {
    id: "fundraiser",
    label: "Pengajuan Penggalang Dana",
    to: "/pengajuan-penggalang-dana",
    icon: "heart-hand",
  },
  {
    id: "notifications",
    label: "Pengaturan Notifikasi",
    to: "/pengaturan-notifikasi",
    icon: "bell",
  },
  {
    id: "settings",
    label: "Pengaturan Akun",
    to: "/pengaturan-akun",
    icon: "settings",
  },
];

interface AccountShellProps {
  activeTab?: AccountNavItem["id"];
  showSidebar?: boolean;
  children: ReactNode;
}

/**
 * Layout bersama untuk halaman akun & pengaturan Dondu:
 * - Navbar tanpa tautan tengah, tautan "← Kembali ke Beranda",
 * - kartu utama berbingkai tipis dengan sidebar kiri "Pengaturan" (opsional),
 * - gradasi bawah menuju footer, dan SiteFooter.
 */
export function AccountShell({
  activeTab,
  showSidebar = true,
  children,
}: AccountShellProps) {
  const { pathname } = useLocation();
  const [query, setQuery] = useState("");
  const isLoggedIn = isUserAuthenticated();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: pathname }} />;
  }

  return (
    <div className="landing-root min-h-screen bg-white">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-white"
      >
        Lewati ke konten utama
      </a>

      <SiteNavbar
        query={query}
        onQueryChange={setQuery}
        containerClassName="container-x"
        hideNavLinks
      />

      <main id="konten-utama" className="bg-white">
        <div className="container-x pt-7 pb-8 sm:pt-9">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-[13px] font-medium text-brand-500 transition-colors duration-200 hover:text-brand-600"
          >
            <Icon
              name="arrow-left"
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-1"
            />
            Kembali ke Beranda
          </Link>

          <div className="account-card-settle mt-5 min-h-[560px] rounded-[14px] border border-black/35 bg-white p-5 sm:p-8 lg:p-10">
            {showSidebar ? (
              <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
                <aside
                  aria-label="Menu pengaturan akun"
                  className="w-full shrink-0 lg:w-[248px]"
                >
                  <h1 className="px-3 text-[16px] font-semibold text-brand-500 sm:text-[18px]">
                    Pengaturan
                  </h1>

                  <nav className="no-scrollbar mt-4 flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                    {ACCOUNT_SIDEBAR_ITEMS.map((item) => {
                      const isActive = activeTab === item.id;

                      return (
                        <Link
                          key={item.id}
                          to={item.to}
                          aria-current={isActive ? "page" : undefined}
                          className={[
                            "group flex shrink-0 items-center gap-2.5 rounded-[5px] px-3 py-2 text-[12.5px] transition-all duration-200 hover:translate-x-1 active:scale-[0.99] lg:shrink lg:gap-3",
                            isActive
                              ? "bg-[#edf9f6] font-medium text-ink"
                              : "font-light text-ink/85 hover:bg-[#edf9f6]/70",
                          ].join(" ")}
                        >
                          <Icon
                            name={item.icon}
                            size={16}
                            className="shrink-0 text-brand-500 transition-transform duration-200 group-hover:scale-110"
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </aside>

                <div className="min-w-0 flex-1 lg:border-l lg:border-black/10 lg:pl-10">
                  {children}
                </div>
              </div>
            ) : (
              children
            )}
          </div>
        </div>

        <div className="account-prefooter-fade h-24 sm:h-32" aria-hidden="true" />
      </main>

      <SiteFooter containerClassName="container-x" />
    </div>
  );
}