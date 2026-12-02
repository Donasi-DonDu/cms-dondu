import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { MouseEvent } from "react";

import { Icon } from "@/shared/components/ui/Icon";
import { logout } from "@/features/auth/api";
import {
  ApiError,
  formatError,
  getAuthToken,
} from "@/shared/lib/api-client";
import { getStoredAuthUser, type StoredAuthUser } from "@/shared/lib/auth";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";
import {
  getNotifications,
  markNotificationRead,
} from "@/features/notifications/api";
import {
  NotificationBell,
  ProfileMenu,
  type NotificationStatus,
} from "@/app/layouts/NavbarUserActions";
import {
  getUserInitials,
  PROFILE_ACCOUNT_LINKS,
  type NavbarMenu,
} from "@/app/layouts/navbarMenuData";
import { type NotificationItem } from "@/features/notifications/data/notifications";

const SEARCH_HISTORY_KEY = "dondu-search-history";
const MAX_HISTORY = 8;

interface IndicatorRect {
  left: number;
  width: number;
}

/** Menyimpan posisi garis aktif terakhir agar tetap bergeser mulus antar halaman. */
let cachedNavIndicator: IndicatorRect | null = null;

interface SiteNavLink {
  label: string;
  to?: string;
  hash?: string;
}

const BASE_NAV_LINKS: SiteNavLink[] = [
  { label: "Beranda", hash: "#beranda" },
  { label: "Katalog", to: "/katalog" },
  { label: "Cara Berdonasi", to: "/cara-berdonasi" },
  { label: "Bantuan", to: "/bantuan" },
];

const FUNDRAISE_NAV_LINK: SiteNavLink = {
  label: "Cara Menggalang Donasi",
  to: "/cara-menggalang-donasi",
};

interface SiteNavbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit?: () => void;
  containerClassName?: string;
  hideNavLinks?: boolean;
}

function getSearchHistory(): string[] {
  try {
    const saved = localStorage.getItem(SEARCH_HISTORY_KEY);

    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item): item is string => typeof item === "string",
    );
  } catch {
    return [];
  }
}

function saveSearchHistory(value: string) {
  const keyword = value.trim();

  if (!keyword) return;

  const history = getSearchHistory();

  const updated = [
    keyword,
    ...history.filter(
      (item) => item.toLowerCase() !== keyword.toLowerCase(),
    ),
  ].slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(updated),
    );
  } catch {
    // Pencarian tetap berjalan jika localStorage tidak tersedia.
  }
}

export function SiteNavbar({
  query,
  onQueryChange,
  onSearchSubmit,
  containerClassName = "site-container",
  hideNavLinks = false,
}: SiteNavbarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isLanding = pathname === "/";
  const isHistoryPage = pathname === "/search/history";

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [openMenu, setOpenMenu] = useState<NavbarMenu>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifStatus, setNotifStatus] = useState<NotificationStatus>("idle");
  const [notifError, setNotifError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMarkingNotifs, setIsMarkingNotifs] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [indicator, setIndicator] = useState<IndicatorRect | null>(
    () => cachedNavIndicator,
  );
  const navListRef = useRef<HTMLUListElement>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [authUser, setAuthUser] = useState<StoredAuthUser | null>(() =>
    getStoredAuthUser(),
  );

  useEffect(() => {
    const syncAuth = () => setAuthUser(getStoredAuthUser());
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  const isAuthenticated = authUser !== null;

  /** Pesan galat yang sesuai konteks (401 = sesi kedaluwarsa, bukan salah login). */
  const describeNotifError = (err: unknown) =>
    err instanceof ApiError && err.status === 401
      ? "Sesi sudah berakhir. Silakan masuk kembali."
      : formatError(err);

  const loadNotifications = async () => {
    const token = getAuthToken();

    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      setNotifError("");
      setNotifStatus("idle");
      return;
    }

    setNotifStatus("loading");
    setNotifError("");

    try {
      const result = await getNotifications(token);
      setNotifications(result.items);
      setUnreadCount(result.unreadCount);
      setNotifStatus("success");
    } catch (err) {
      setNotifStatus("error");
      setNotifError(describeNotifError(err));
    }
  };

  // Muat notifikasi saat sesi berubah (masuk/keluar/pindah tab).
  useEffect(() => {
    void loadNotifications();
  }, [isAuthenticated]);

  const navLinks = useMemo<SiteNavLink[]>(() => {
    if (!authUser) return BASE_NAV_LINKS;

    return [
      BASE_NAV_LINKS[0],
      BASE_NAV_LINKS[1],
      BASE_NAV_LINKS[2],
      FUNDRAISE_NAV_LINK,
      BASE_NAV_LINKS[3],
    ];
  }, [authUser]);

  const activeNavLabel = useMemo(() => {
    const found = navLinks.find((link) =>
      link.to
        ? link.to === "/katalog"
          ? pathname.startsWith("/katalog") || pathname.startsWith("/search")
          : pathname === link.to
        : isLanding && link.hash === "#beranda",
    );
    return found?.label ?? null;
  }, [isLanding, navLinks, pathname]);

  useLayoutEffect(() => {
    const measure = () => {
      if (hideNavLinks || !activeNavLabel) {
        cachedNavIndicator = null;
        setIndicator(null);
        return;
      }

      const activeEl = navLinkRefs.current[activeNavLabel];
      if (!activeEl) return;

      const next = { left: activeEl.offsetLeft, width: activeEl.offsetWidth };
      cachedNavIndicator = next;
      setIndicator(next);
    };

    measure();
    const list = navListRef.current;
    if (!list) return;

    const observer = new ResizeObserver(measure);
    observer.observe(list);
    void document.fonts?.ready.then(measure);

    return () => {
      observer.disconnect();
    };
  }, [activeNavLabel, hideNavLinks, navLinks.length]);

  const searchSuggestions = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    const suggestions = CATALOG_ITEMS.flatMap((campaign) => [
      campaign.title,
      campaign.category,
      ...campaign.tags,
    ]);

    return [...new Set(suggestions)]
      .filter((item) =>
        keyword ? item.toLowerCase().includes(keyword) : true,
      )
      .slice(0, 7);
  }, [query]);

  const filteredHistory = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) return searchHistory;

    return searchHistory.filter((item) =>
      item.toLowerCase().includes(keyword),
    );
  }, [query, searchHistory]);

  const loadHistory = () => {
    setSearchHistory(getSearchHistory());
  };

  useEffect(() => {
    if (isSearchFocused) {
      loadHistory();
    }
  }, [isSearchFocused, pathname]);

  // Menu notifikasi/profil selalu tertutup saat berpindah halaman
  // (disesuaikan saat render, bukan di dalam efek).
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpenMenu(null);
  }

  useEffect(() => {
    if (!openMenu) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openMenu]);

  const openNavbarMenu = (menu: Exclude<NavbarMenu, null>) => {
    setIsSearchFocused(false);
    setOpenMenu(menu);

    // Selalu tampilkan data terbaru setiap kali panel notifikasi dibuka.
    if (menu === "notif" && notifStatus !== "loading") {
      void loadNotifications();
    }
  };

  const closeNavbarMenu = () => setOpenMenu(null);

  /** Tandai seluruh notifikasi belum dibaca, optimistik dengan rollback. */
  const markAllNotificationsRead = async () => {
    const token = getAuthToken();
    const unreadItems = notifications.filter((item) => !item.read);

    if (!token || unreadItems.length === 0 || isMarkingNotifs) return;

    const previousItems = notifications;
    const previousUnread = unreadCount;

    setNotifications((items) =>
      items.map((item) => ({ ...item, read: true })),
    );
    setUnreadCount(0);
    setNotifError("");
    setIsMarkingNotifs(true);

    try {
      for (const item of unreadItems) {
        await markNotificationRead(item.id, token);
      }
    } catch (err) {
      // Server menolak → kembalikan tampilan ke keadaan semula.
      setNotifications(previousItems);
      setUnreadCount(previousUnread);
      setNotifError(describeNotifError(err));
    } finally {
      setIsMarkingNotifs(false);
    }
  };

  /** Tandai satu notifikasi dibaca (dari daftar), optimistik dengan rollback. */
  const markNotificationAsRead = async (id: NotificationItem["id"]) => {
    const token = getAuthToken();
    const target = notifications.find((item) => item.id === id);

    if (!token || !target || target.read) return;

    const previousUnread = unreadCount;

    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    setNotifError("");

    try {
      await markNotificationRead(id, token);
    } catch (err) {
      setNotifications((items) =>
        items.map((item) =>
          item.id === id ? { ...item, read: false } : item,
        ),
      );
      setUnreadCount(previousUnread);
      setNotifError(describeNotifError(err));
    }
  };

  const handleSearch = (value: string) => {
    const keyword = value.trim();

    if (!keyword) {
      setIsSearchFocused(false);
      return;
    }

    saveSearchHistory(keyword);
    setSearchHistory(getSearchHistory());
    setIsSearchFocused(false);
    setIsMenuOpen(false);

    onSearchSubmit?.();

    navigate(`/search?q=${encodeURIComponent(keyword)}`);
  };

  const handleSelectSuggestion = (value: string) => {
    onQueryChange(value);
    handleSearch(value);
  };

  const handleSelectHistory = (value: string) => {
    onQueryChange(value);
    handleSearch(value);
  };

  const handleDeleteHistory = (value: string) => {
    const updated = searchHistory.filter(
      (item) => item !== value,
    );

    setSearchHistory(updated);

    try {
      localStorage.setItem(
        SEARCH_HISTORY_KEY,
        JSON.stringify(updated),
      );
    } catch {
      // Abaikan jika penyimpanan gagal.
    }
  };

  const handleClearHistory = () => {
    setSearchHistory([]);

    try {
      localStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch {
      // Abaikan jika penyimpanan gagal.
    }
  };

  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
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

    if (link.hash === "#beranda") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      document
        .querySelector(link.hash ?? "")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    window.history.replaceState(null, "", link.hash);
  };

  const openAuth = (mode: "login" | "register") => {
    setIsMenuOpen(false);
    navigate(mode === "login" ? "/login" : "/register");
  };

  const handleLogout = async () => {
    const token = localStorage.getItem(STORAGE_KEYS.token);

    setIsMenuOpen(false);
    setOpenMenu(null);

    try {
      if (token) await logout(token);
    } catch {
      // Sesi tetap dibersihkan secara lokal.
    } finally {
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.user);
      setAuthUser(null);
      navigate("/");
    }
  };

  const renderSearchDropdown = () => {
    if (!isSearchFocused) return null;

    return (
      <>
        <button
          type="button"
          aria-label="Tutup dropdown pencarian"
          onClick={() => setIsSearchFocused(false)}
          className="fixed inset-0 z-[55] cursor-default"
        />

        <div className="absolute top-[calc(100%+10px)] right-0 z-[60] w-full overflow-hidden rounded-xl border border-line bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          {isHistoryPage ? (
            <>
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                  Riwayat Pencarian
                </p>

                {searchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="text-[10px] font-medium text-brand-500 hover:text-brand-700"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>

              {filteredHistory.length > 0 ? (
                <div className="max-h-[260px] overflow-y-auto py-1">
                  {filteredHistory.map((item, index) => (
                    <div
                      key={`${item}-${index}`}
                      className="flex items-center gap-2 px-3 hover:bg-surface"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectHistory(item)}
                        className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left text-[12px] text-ink/80"
                      >
                        <Icon
                          name="clock"
                          size={14}
                          className="shrink-0 text-muted"
                        />
                        <span className="truncate">{item}</span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Hapus riwayat ${item}`}
                        onClick={() => handleDeleteHistory(item)}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-white hover:text-red-500"
                      >
                        <span className="text-[17px] leading-none">
                          ×
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="px-4 py-5 text-center text-[11px] text-muted">
                  {searchHistory.length === 0
                    ? "Belum ada riwayat pencarian."
                    : "Riwayat pencarian tidak ditemukan."}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="border-b border-line px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-muted">
                Saran Pencarian
              </p>

              {searchSuggestions.length > 0 ? (
                <div className="max-h-[260px] overflow-y-auto py-1">
                  {searchSuggestions.map((item, index) => (
                    <button
                      key={`${item}-${index}`}
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-[12px] text-ink/80 hover:bg-surface hover:text-brand-600"
                    >
                      <Icon
                        name="search"
                        size={14}
                        className="shrink-0 text-muted"
                      />
                      <span className="truncate">{item}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="px-4 py-5 text-center text-[11px] text-muted">
                  Saran pencarian tidak ditemukan.
                </p>
              )}
            </>
          )}
        </div>
      </>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-shell">
      <nav
        className={`${containerClassName} flex h-[68px] items-center gap-4 lg:gap-6`}
        aria-label="Navigasi utama"
      >
        {/* Logo DONDU */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="DONDU - kembali ke beranda"
        >
          <img
            src="/images/dondu-logo-green.png"
            alt=""
            className="h-10 w-auto object-contain sm:h-12"
          />

        </button>

        {!hideNavLinks && (
          <ul
            ref={navListRef}
            className="relative ml-2 hidden h-full shrink-0 items-center gap-4 lg:flex xl:ml-8 xl:gap-6 2xl:ml-14 2xl:gap-8"
          >
            {navLinks.map((link) => {
              const active = activeNavLabel === link.label;

              return (
                <li key={link.label} className="h-full">
                  <a
                    ref={(node) => {
                      navLinkRefs.current[link.label] = node;
                    }}
                    href={link.to ?? (isLanding ? link.hash : `/${link.hash ?? ""}`)}
                    onClick={(event) => handleNavClick(event, link)}
                    className={[
                      "inline-flex h-full items-center whitespace-nowrap pt-[3px] text-[13px] transition-colors duration-300",
                      active
                        ? "font-medium text-brand-600"
                        : "text-muted hover:text-brand-600",
                    ].join(" ")}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}

            {indicator ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-[3px] rounded-full bg-brand-500 transition-[transform,width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  width: indicator.width,
                  transform: `translateX(${indicator.left}px)`,
                }}
              />
            ) : null}
          </ul>
        )}

        {/* Search Desktop */}
        <div className="relative ml-auto hidden w-[190px] shrink-0 md:block lg:w-[205px] xl:w-[250px] 2xl:w-[310px]">
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch(query);
            }}
            className="relative"
          >
            <Icon
              name="search"
              size={14}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />

            <input
              type="text"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              onFocus={() => {
                setOpenMenu(null);
                setIsSearchFocused(true);
              }}
              placeholder="Cari Penggalangan"
              aria-label="Cari penggalangan dana"
              className="h-[36px] w-full rounded-full bg-[#f3f3f3] pr-16 pl-10 text-[12px] text-ink outline-none placeholder:text-muted/80 focus:ring-1 focus:ring-brand-300"
            />

            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Hapus kata pencarian"
                className="absolute top-1/2 right-10 -translate-y-1/2 text-muted hover:text-ink"
              >
                ×
              </button>
            )}

            <button
              type="submit"
              aria-label="Cari"
              className="absolute top-1/2 right-1 grid size-[26px] -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-white hover:bg-brand-600"
            >
              <Icon name="arrow-right" size={13} />
            </button>
          </form>

          {renderSearchDropdown()}
        </div>

        {/* Auth Desktop */}
        <div className="ml-[20px] hidden items-center gap-3 lg:flex xl:gap-[16px]">
          {authUser ? (
            <>
              <NotificationBell
                isOpen={openMenu === "notif"}
                onOpen={() => openNavbarMenu("notif")}
                onClose={closeNavbarMenu}
                items={notifications}
                unreadCount={unreadCount}
                status={notifStatus}
                error={notifError}
                isMarking={isMarkingNotifs}
                onMarkAllRead={() => void markAllNotificationsRead()}
                onMarkRead={(id) => void markNotificationAsRead(id)}
                onRetry={() => void loadNotifications()}
              />

              <ProfileMenu
                name={authUser.name}
                email={authUser.email}
                isOpen={openMenu === "profile"}
                onOpen={() => openNavbarMenu("profile")}
                onClose={closeNavbarMenu}
                onLogout={handleLogout}
              />

              <button
                type="button"
                aria-label="Menu akun"
                aria-expanded={openMenu === "profile"}
                onClick={() =>
                  openMenu === "profile"
                    ? closeNavbarMenu()
                    : openNavbarMenu("profile")
                }
                className="grid size-9 place-items-center rounded-lg text-ink transition-colors hover:bg-[#edf9f6] hover:text-brand-500"
              >
                <Icon name="menu" size={20} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="inline-flex h-[34px] min-w-[88px] items-center justify-center rounded-full border border-brand-500 px-5 text-[12px] font-medium text-brand-600 hover:bg-brand-50"
              >
                Masuk
              </button>

              <button
                type="button"
                onClick={() => openAuth("register")}
                className="inline-flex h-[34px] min-w-[88px] items-center justify-center rounded-full bg-brand-500 px-5 text-[12px] font-medium text-white hover:bg-brand-600"
              >
                Daftar
              </button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="ml-auto grid size-10 place-items-center rounded-xl border border-line text-ink lg:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="site-mobile-menu"
          aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <Icon name={isMenuOpen ? "close" : "menu"} size={20} />
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          id="site-mobile-menu"
          className="border-t border-line bg-white lg:hidden"
        >
          <div className={`${containerClassName} flex flex-col gap-2 py-4`}>
            <div className="relative">
              <form
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleSearch(query);
                }}
                className="relative mb-2"
              >
                <Icon
                  name="search"
                  size={15}
                  className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
                />

                <input
                  type="text"
                  value={query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  onFocus={() => {
                    setOpenMenu(null);
                    setIsSearchFocused(true);
                  }}
                  placeholder="Cari Penggalangan"
                  aria-label="Cari penggalangan dana"
                  className="h-11 w-full rounded-full bg-[#f3f3f3] pr-20 pl-10 text-[13px] outline-none"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => onQueryChange("")}
                    aria-label="Hapus kata pencarian"
                    className="absolute top-1/2 right-12 -translate-y-1/2 text-muted"
                  >
                    ×
                  </button>
                )}

                <button
                  type="submit"
                  aria-label="Cari"
                  className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-white"
                >
                  <Icon name="arrow-right" size={14} />
                </button>
              </form>

              {renderSearchDropdown()}
            </div>

            {navLinks.map((link) => {
              const active = activeNavLabel === link.label;

              return (
                <a
                  key={link.label}
                  href={link.to ?? (isLanding ? link.hash : `/${link.hash ?? ""}`)}
                  onClick={(event) => handleNavClick(event, link)}
                  className={[
                    "rounded-xl px-3 py-2.5 text-[13px] transition",
                    active
                      ? "bg-brand-50 font-medium text-brand-700"
                      : "text-ink/80 hover:bg-brand-50 hover:text-brand-700",
                  ].join(" ")}
                >
                  {link.label}
                </a>
              );
            })}

            <div className="mt-2 border-t border-line pt-4">
              {authUser ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-black/[0.06] text-[13px] font-bold text-brand-500">
                      {getUserInitials(authUser.name)}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-black">
                        {authUser.name}
                      </p>

                      <p className="truncate text-[11px] font-light text-black/80">
                        Pendonasi · Akun Terverifikasi
                      </p>
                    </div>

                    <NotificationBell
                      isOpen={openMenu === "notif"}
                      onOpen={() => openNavbarMenu("notif")}
                      onClose={closeNavbarMenu}
                      items={notifications}
                      unreadCount={unreadCount}
                      status={notifStatus}
                      error={notifError}
                      isMarking={isMarkingNotifs}
                      onMarkAllRead={() => void markAllNotificationsRead()}
                      onMarkRead={(id) => void markNotificationAsRead(id)}
                      onRetry={() => void loadNotifications()}
                    />
                  </div>

                  <div className="flex flex-col gap-1 border-t border-black/15 pt-2">
                    {PROFILE_ACCOUNT_LINKS.map((item) => {
                      const active = pathname === item.to;

                      return (
                        <button
                          key={item.to}
                          type="button"
                          onClick={() => {
                            setIsMenuOpen(false);
                            setOpenMenu(null);
                            navigate(item.to);
                          }}
                          className={[
                            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors",
                            active
                              ? "bg-[#edf9f6] font-medium text-brand-600"
                              : "font-light text-black hover:bg-[#edf9f6]",
                          ].join(" ")}
                        >
                          <Icon
                            name={item.icon}
                            size={17}
                            className="shrink-0 text-brand-500"
                          />
                          <span className="truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-10 items-center justify-center gap-2 rounded-full border border-black/20 text-[13px] font-medium text-black/60 transition-colors hover:border-[#ff0000]/40 hover:bg-[#edf9f6] hover:text-[#ff0000]"
                  >
                    <Icon name="log-out" size={16} />
                    Keluar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openAuth("login")}
                    className="h-10 rounded-full border border-brand-500 text-[13px] font-medium text-brand-600"
                  >
                    Masuk
                  </button>

                  <button
                    type="button"
                    onClick={() => openAuth("register")}
                    className="h-10 rounded-full bg-brand-500 text-[13px] font-medium text-white"
                  >
                    Daftar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}