import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { MouseEvent } from "react";

import { Icon } from "@/shared/components/ui/Icon";
import { logout } from "@/features/auth/api";
import {
  ApiError,
  formatError,
  getAuthToken,
  SESSION_EXPIRED_EVENT,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";
import { searchCampaigns } from "@/features/catalog/api/campaignsApi";
import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";
import {
  clearStoredSession,
  getStoredAuthUser,
  getStoredRefreshToken,
  type StoredAuthUser,
} from "@/shared/lib/auth";
import {
  clearSearchHistory,
  getSearchHistory,
  removeSearchHistoryItem,
  saveSearchHistory,
} from "@/shared/lib/searchHistory";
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
  PROFILE_ACCOUNT_LINKS,
  type NavbarMenu,
} from "@/app/layouts/navbarMenuData";
import type { NotificationItem } from "@/features/notifications/data/notifications";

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

const FUNDRAISER_APPLY_ROUTE = "/pengajuan-penggalang-dana";
// TODO: Ganti route ini ke halaman khusus penggalang terdaftar jika sudah tersedia.
const REGISTERED_FUNDRAISER_ROUTE = FUNDRAISER_APPLY_ROUTE;

function isRegisteredFundraiserUser(user: StoredAuthUser | null): boolean {
  if (!user) return false;
  const record = user as unknown as Record<string, unknown>;
  const hasApprovedStatus =
    record.fundraiserStatus === "APPROVED" ||
    record.fundraiserStatus === "VERIFIED";

  return Boolean(
    record.isFundraiser ??
      record.is_fundraiser ??
      record.hasFundraiserProfile ??
      hasApprovedStatus,
  );
}

function resolveProfileNavTarget(
  defaultTo: string,
  user: StoredAuthUser | null,
): string {
  if (defaultTo !== FUNDRAISER_APPLY_ROUTE) {
    return defaultTo;
  }

  return isRegisteredFundraiserUser(user)
    ? REGISTERED_FUNDRAISER_ROUTE
    : FUNDRAISER_APPLY_ROUTE;
}

interface SiteNavbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearchSubmit?: () => void;
  /**
   * Dipanggil saat tombol × (hapus kata pencarian) ditekan. Bila tidak
   * disediakan, perilakunya kembali ke `onQueryChange("")` — membersihkan
   * teks saja tanpa navigasi.
   */
  onSearchClear?: () => void;
  containerClassName?: string;
  hideNavLinks?: boolean;
}

export function SiteNavbar({
  query,
  onQueryChange,
  onSearchSubmit,
  onSearchClear,
  containerClassName = "site-container",
  hideNavLinks = false,
}: SiteNavbarProps) {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();

  /**
   * Rute asal yang dibawa `location.state` (mis. halaman yang sedang
   * terbuka saat sesi berakhir). Diteruskan ke `/login` agar setelah
   * masuk kembali pengguna kembali ke halaman yang tadi dibuka.
   */
  const returnTo =
    typeof (state as { from?: unknown } | null)?.from === "string"
      ? (state as { from: string }).from
      : undefined;

  const isLanding = pathname === "/";

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchSurface, setSearchSurface] = useState<"desktop" | "mobile" | null>(
    null,
  );
  const [openMenu, setOpenMenu] = useState<NavbarMenu>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [notifStatus, setNotifStatus] = useState<NotificationStatus>("loading");
  const [notifError, setNotifError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMarkingNotifs, setIsMarkingNotifs] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(() =>
    getSearchHistory(),
  );
  const [apiSuggestions, setApiSuggestions] = useState<string[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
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
    // `storage` hanya fire di tab lain; sesi yang berakhir di tab ini
    // (401 / TTL) harus disinkronkan lewat event sesi agar navbar
    // langsung kembali menampilkan tombol Masuk/Daftar.
    window.addEventListener("storage", syncAuth);
    window.addEventListener(SESSION_EXPIRED_EVENT, syncAuth);
    window.addEventListener(SESSION_RESTORED_EVENT, syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener(SESSION_EXPIRED_EVENT, syncAuth);
      window.removeEventListener(SESSION_RESTORED_EVENT, syncAuth);
    };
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
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        return loadNotifications();
      }
    });
    return () => {
      cancelled = true;
    };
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

  const filteredHistory = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const list = keyword
      ? searchHistory.filter((item) => item.toLowerCase().includes(keyword))
      : searchHistory;

    return list.slice(0, 4);
  }, [query, searchHistory]);

  // Fetch saran pencarian langsung dari endpoint GET /api/campaigns saat dropdown aktif.
  useEffect(() => {
    if (!searchSurface) return;

    const controller = new AbortController();
    const keyword = query.trim();

    const timer = window.setTimeout(async () => {
      setIsLoadingSuggestions(true);
      try {
        const result = await searchCampaigns({
          search: keyword,
          perPage: 6,
          signal: controller.signal,
        });

        const historyLower = new Set(
          filteredHistory.map((item) => item.toLowerCase()),
        );
        const titles = result.items
          .map((item) => item.title)
          .filter((title) => !historyLower.has(title.toLowerCase()));

        setApiSuggestions([...new Set(titles)].slice(0, 5));
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const fallback = CATALOG_ITEMS.map((c) => c.title).filter((title) =>
          keyword ? title.toLowerCase().includes(keyword.toLowerCase()) : true,
        );
        setApiSuggestions([...new Set(fallback)].slice(0, 5));
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingSuggestions(false);
        }
      }
    }, keyword ? 260 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchSurface, filteredHistory]);

  // Menu notifikasi/profil selalu tertutup saat berpindah halaman.
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpenMenu(null);
    setSearchSurface(null);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (!openMenu && !searchSurface) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setSearchSurface(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openMenu, searchSurface]);

  const openNavbarMenu = (menu: Exclude<NavbarMenu, null>) => {
    setSearchSurface(null);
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
      setSearchSurface(null);

      // Di halaman hasil pencarian, submit dengan kolom kosong dianggap
      // membersihkan pencarian: kembali ke katalog, bukan tetap di mode search.
      if (pathname.startsWith("/search")) {
        navigate("/katalog");
      }

      return;
    }

    setSearchHistory(saveSearchHistory(keyword));
    setSearchSurface(null);
    setIsMenuOpen(false);

    onSearchSubmit?.();
    navigate(`/search?q=${encodeURIComponent(keyword)}`);
  };

  const handleSelectSearchTerm = (value: string) => {
    onQueryChange(value);
    handleSearch(value);
  };

  const handleDeleteHistory = (value: string) => {
    setSearchHistory(removeSearchHistoryItem(value));
  };

  const handleClearHistory = () => {
    setSearchHistory(clearSearchHistory());
  };

  // Navigasi menu utama.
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

    // Dari halaman lain, kembali ke Beranda tanpa hash.
    // LandingPage akan mengatur scroll ke posisi paling atas.
    if (!isLanding) {
      navigate("/");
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
    navigate(mode === "login" ? "/login" : "/register", {
      state: returnTo ? { from: returnTo } : undefined,
    });
  };

  const handleLogout = async () => {
    const token = getAuthToken();
    const refreshToken = getStoredRefreshToken();

    setIsMenuOpen(false);
    setOpenMenu(null);

    try {
      if (token) await logout(token, refreshToken);
    } catch {
      // Sesi tetap dibersihkan secara lokal.
    } finally {
      clearStoredSession();
      setAuthUser(null);
      navigate("/");
    }
  };

  const renderSearchDropdown = (surface: "desktop" | "mobile") => {
    if (searchSurface !== surface) return null;

    const hasHistory = filteredHistory.length > 0;
    const hasSuggestions = apiSuggestions.length > 0;

    return (
      <>
        <button
          type="button"
          aria-label="Tutup dropdown pencarian"
          onClick={() => setSearchSurface(null)}
          className="fixed inset-0 z-[55] cursor-default"
        />

        <div className="account-dropdown-in absolute top-[calc(100%+10px)] right-0 left-0 z-[60] overflow-hidden rounded-[20px] border border-line/60 bg-white p-2 shadow-[0_10px_28px_rgba(0,0,0,0.14)]">
          {hasHistory && (
            <div className="flex flex-col gap-0.5">
              {filteredHistory.map((item) => (
                <div
                  key={`history-${item}`}
                  className="group flex items-center gap-2 rounded-[10px] px-3 transition-colors hover:bg-[#e2f2ec]"
                >
                  <button
                    type="button"
                    onClick={() => handleSelectSearchTerm(item)}
                    className="flex min-w-0 flex-1 items-center gap-3 py-2.5 text-left text-[13px] text-ink"
                  >
                    <Icon
                      name="history"
                      size={16}
                      className="shrink-0 text-muted"
                    />
                    <span className="truncate">{item}</span>
                  </button>

                  <button
                    type="button"
                    aria-label={`Hapus pencarian ${item}`}
                    onClick={() => handleDeleteHistory(item)}
                    className="grid size-6 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-white/70 hover:text-red-500"
                  >
                    <Icon name="close" size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {hasSuggestions && (
            <div
              className={
                hasHistory
                  ? "mt-0.5 flex flex-col gap-0.5"
                  : "flex flex-col gap-0.5"
              }
            >
              {apiSuggestions.map((item) => (
                <button
                  key={`suggest-${item}`}
                  type="button"
                  onClick={() => handleSelectSearchTerm(item)}
                  className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[13px] text-ink transition-colors hover:bg-[#e2f2ec]"
                >
                  <Icon
                    name="search"
                    size={16}
                    className="shrink-0 text-muted"
                  />
                  <span className="truncate">{item}</span>
                </button>
              ))}
            </div>
          )}

          {!hasHistory && !hasSuggestions && (
            <p className="px-4 py-4 text-center text-[12px] text-muted">
              {isLoadingSuggestions
                ? "Mencari penggalangan..."
                : "Penggalangan tidak ditemukan."}
            </p>
          )}

          {hasHistory && (
            <div className="mt-1 flex items-center justify-between border-t border-line/60 px-3 pt-2 pb-1">
              <span className="text-[10.5px] text-muted">
                Pencarian Terbaru
              </span>
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-[10.5px] font-medium text-brand-500 hover:text-brand-700"
              >
                Hapus Semua
              </button>
            </div>
          )}
        </div>
      </>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-shell">
      <nav
        className={`${containerClassName} flex h-[68px] items-center gap-3 sm:gap-4 lg:gap-6`}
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
            className="h-9 w-auto object-contain sm:h-11"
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
                    href={
                      link.to ??
                      (isLanding ? link.hash : `/${link.hash ?? ""}`)
                    }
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

        {/* Search Desktop & Tablet (>= 768px) */}
        <div className="relative ml-auto hidden w-[210px] shrink-0 md:block lg:w-[205px] xl:w-[250px] 2xl:w-[310px]">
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
                setSearchHistory(getSearchHistory());
                setSearchSurface("desktop");
              }}
              placeholder="Cari Penggalangan"
              aria-label="Cari penggalangan dana"
              className={[
                "h-[36px] w-full rounded-full pr-16 pl-10 text-[12px] text-ink outline-none transition-colors placeholder:text-muted/80",
                searchSurface === "desktop"
                  ? "border-[1.5px] border-brand-500 bg-white"
                  : "border border-transparent bg-[#f3f3f3] focus:border-brand-400",
              ].join(" ")}
            />

            {query && (
              <button
                type="button"
                onClick={() => (onSearchClear ?? onQueryChange)("")}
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

          {renderSearchDropdown("desktop")}
        </div>

        {/* Auth & User Actions */}
        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-2 lg:ml-4 lg:gap-3">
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
                className="hidden size-9 place-items-center rounded-lg text-ink transition-colors hover:bg-[#edf9f6] hover:text-brand-500 lg:grid"
              >
                <Icon name="menu" size={20} />
              </button>
            </>
          ) : (
            <div className="hidden items-center gap-3 lg:flex">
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
            </div>
          )}

          {/* Mobile/Tablet Hamburger Button */}
          <button
            type="button"
            className="grid size-10 place-items-center rounded-xl border border-line text-ink lg:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="site-mobile-menu"
            aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => {
              setOpenMenu(null);
              setSearchSurface(null);
              setIsMenuOpen((open) => !open);
            }}
          >
            <Icon name={isMenuOpen ? "close" : "menu"} size={20} />
          </button>
        </div>
      </nav>

      {/* Mobile & Tablet Drawer (< 1024px) */}
      {isMenuOpen && (
        <div
          id="site-mobile-menu"
          className="border-t border-line bg-white lg:hidden"
        >
          <div className={`${containerClassName} flex flex-col gap-2 py-4`}>
            {/* Search hanya di < 768px agar tidak double dengan header */}
            <div className="relative md:hidden">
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
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
                />

                <input
                  type="text"
                  value={query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  onFocus={() => {
                    setOpenMenu(null);
                    setSearchHistory(getSearchHistory());
                    setSearchSurface("mobile");
                  }}
                  placeholder="Cari Penggalangan"
                  aria-label="Cari penggalangan dana"
                  className={[
                    "h-11 w-full rounded-full pr-20 pl-10 text-[13px] outline-none transition-colors",
                    searchSurface === "mobile"
                      ? "border-[1.5px] border-brand-500 bg-white"
                      : "bg-[#f3f3f3]",
                  ].join(" ")}
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => (onSearchClear ?? onQueryChange)("")}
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

              {renderSearchDropdown("mobile")}
            </div>

            {!hideNavLinks &&
              navLinks.map((link) => {
                const active = activeNavLabel === link.label;

                return (
                  <a
                    key={link.label}
                    href={
                      link.to ??
                      (isLanding ? link.hash : `/${link.hash ?? ""}`)
                    }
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
                <div className="flex flex-col gap-2">
                  {PROFILE_ACCOUNT_LINKS.map((item) => {
                    const targetTo = resolveProfileNavTarget(item.to, authUser);
                    const active = pathname === targetTo;

                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => {
                          setIsMenuOpen(false);
                          setOpenMenu(null);
                          navigate(targetTo);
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

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex h-10 items-center justify-center gap-2 rounded-full border border-black/20 text-[13px] font-medium text-black/60 transition-colors hover:border-[#ff0000]/40 hover:bg-[#edf9f6] hover:text-[#ff0000]"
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