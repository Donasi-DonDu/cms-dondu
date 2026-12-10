import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { DonduLoadingOverlay } from "@/shared/components/ui/DonduLoadingOverlay";

const RESOURCE_TIMEOUT_MS = 8000;
const SOFT_DEBOUNCE_MS = 90;

function getLoadingTitle(pathname: string): string {
  if (pathname.startsWith("/katalog") || pathname.startsWith("/search")) {
    return "Memuat Katalog Donasi...";
  }
  if (pathname === "/cara-berdonasi") {
    return "Memuat Cara Berdonasi...";
  }
  if (pathname === "/cara-menggalang-donasi") {
    return "Memuat Cara Menggalang Donasi...";
  }
  if (pathname === "/bantuan") {
    return "Memuat Pusat Bantuan...";
  }
  if (pathname === "/profil") {
    return "Memuat Profile Anda...";
  }
  if (pathname === "/riwayat-donasi") {
    return "Memuat Riwayat Donasi...";
  }
  if (pathname === "/donasi-tersimpan") {
    return "Memuat Donasi Tersimpan...";
  }
  if (pathname.startsWith("/pengajuan-penggalang-dana")) {
    return "Memuat Pengajuan Penggalang Donasi...";
  }
  if (pathname === "/pengaturan-notifikasi") {
    return "Memuat Pengaturan Notifikasi...";
  }
  if (pathname === "/pengaturan-akun") {
    return "Memuat Pengaturan Akun...";
  }
  if (pathname === "/register") {
    return "Memuat Halaman Daftar...";
  }
  if (pathname === "/login") {
    return "Memuat Halaman Masuk...";
  }
  return "Memuat Halaman Dondu...";
}

interface RouteReadinessContextValue {
  notifyRouteRendered: (pathname: string) => void;
  notifySuspending: () => void;
}

const RouteReadinessContext = createContext<RouteReadinessContextValue>({
  notifyRouteRendered: () => {},
  notifySuspending: () => {},
});

function hasInitialPreloader(): boolean {
  return document.getElementById("dondu-preloader") !== null;
}

function dismissInitialPreloader() {
  const preloader = document.getElementById("dondu-preloader");
  if (!preloader || preloader.getAttribute("data-leaving") === "true") {
    return;
  }

  preloader.setAttribute("data-leaving", "true");
  window.setTimeout(() => {
    preloader.remove();
  }, 240);
}

function nextFrames(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function waitForWindowLoad(): Promise<void> {
  if (document.readyState === "complete") {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    window.addEventListener("load", () => resolve(), { once: true });
  });
}

function waitForImageElement(img: HTMLImageElement): Promise<void> {
  if (img.complete) {
    return img.decode ? img.decode().catch(() => undefined) : Promise.resolve();
  }

  return new Promise((resolve) => {
    const done = () => {
      if (img.decode) {
        void img.decode().catch(() => undefined).finally(resolve);
      } else {
        resolve();
      }
    };

    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", () => resolve(), { once: true });
  });
}

function waitForUrl(url: string): Promise<void> {
  return new Promise((resolve) => {
    const probe = new Image();
    probe.onload = () => {
      if (probe.decode) {
        void probe.decode().catch(() => undefined).finally(resolve);
      } else {
        resolve();
      }
    };
    probe.onerror = () => resolve();
    probe.src = url;
  });
}

function collectBackgroundUrls(root: HTMLElement): string[] {
  const urls = new Set<string>();
  const elements = [root, ...Array.from(root.querySelectorAll<HTMLElement>("*"))];

  for (const el of elements) {
    const bg = getComputedStyle(el).backgroundImage;
    if (!bg || bg === "none") continue;

    const matches = bg.matchAll(/url\(["']?([^"')]+)["']?\)/g);
    for (const match of matches) {
      const candidate = match[1];
      if (candidate && !candidate.startsWith("data:")) {
        urls.add(candidate);
      }
    }
  }

  return [...urls];
}

async function waitForAllRouteResources(): Promise<void> {
  await waitForWindowLoad();
  await nextFrames();

  const root = document.getElementById("root");
  const tasks: Promise<unknown>[] = [
    document.fonts ? document.fonts.ready.catch(() => undefined) : Promise.resolve(),
  ];

  if (root) {
    const eagerImages = Array.from(root.querySelectorAll("img")).filter(
      (img) => img.loading !== "lazy",
    );

    for (const img of eagerImages) {
      tasks.push(waitForImageElement(img));
    }

    for (const bgUrl of collectBackgroundUrls(root)) {
      tasks.push(waitForUrl(bgUrl));
    }
  }

  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, RESOURCE_TIMEOUT_MS);
  });

  await Promise.race([Promise.all(tasks), timeout]);
}

/**
 * Penanda di dalam <Suspense> untuk memberi tahu ResourceLoadingGate bahwa
 * komponen halaman lazy untuk rute saat ini telah selesai diunduh dan dirender.
 */
export function RouteReadyMarker() {
  const { pathname } = useLocation();
  const { notifyRouteRendered } = useContext(RouteReadinessContext);

  useEffect(() => {
    notifyRouteRendered(pathname);
  }, [pathname, notifyRouteRendered]);

  return null;
}

/**
 * Fallback <Suspense> saat chunk halaman belum termuat:
 * - Saat preload awal (#dondu-preloader) masih tampil, kembalikan null agar tidak ganda.
 * - Setelah itu, tampilkan DonduLoadingOverlay sampai chunk selesai diunduh.
 */
/** Flag untuk menampilkan atau menyembunyikan DonduLoadingOverlay tanpa menghapus implementasinya. */
const ENABLE_DONDU_LOADING_OVERLAY = false;

import { CampaignCardSkeleton } from "@/shared/components/ui/CampaignCardSkeleton";
import { DetailCatalogSkeleton } from "@/features/catalog/components/detail/DetailCatalogSkeleton";

function PageSkeletonFallback({ pathname }: { pathname: string }) {
  const isCatalogDetail =
    pathname.startsWith("/katalog/") && pathname !== "/katalog/";
  const isCatalogList = pathname === "/katalog" || pathname === "/katalog/";

  return (
    <div
      className="landing-root min-h-screen w-full bg-[#fbfbfb]"
      role="status"
      aria-label="Memuat halaman"
    >
      {/* Navbar skeleton */}
      <div className="border-b border-gray-200 bg-white">
        <div className="container-x flex h-[68px] items-center justify-between gap-4">
          <div className="h-7 w-28 rounded-full skeleton-shimmer" />
          <div className="hidden gap-6 md:flex">
            <div className="h-4 w-16 rounded-full skeleton-shimmer" />
            <div className="h-4 w-16 rounded-full skeleton-shimmer" />
            <div className="h-4 w-24 rounded-full skeleton-shimmer" />
            <div className="h-4 w-20 rounded-full skeleton-shimmer" />
          </div>
          <div className="h-9 w-28 rounded-full skeleton-shimmer" />
        </div>
      </div>

      {isCatalogDetail ? (
        <main className="pt-6 pb-10 sm:pt-8 sm:pb-12">
          <DetailCatalogSkeleton />
        </main>
      ) : isCatalogList ? (
        <main>
          <div className="h-[280px] w-full skeleton-shimmer sm:h-[340px]" />
          <div className="container-x pt-14 pb-12 sm:pt-20">
            <div className="h-8 w-52 rounded-full skeleton-shimmer" />
            <div className="mt-3 h-4 w-80 max-w-full rounded-full skeleton-shimmer" />
            <div className="mt-6 h-24 w-full rounded-2xl border border-gray-200 bg-white p-4">
              <div className="h-4 w-48 rounded-full skeleton-shimmer" />
              <div className="mt-4 flex gap-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 w-24 rounded-full skeleton-shimmer" />
                ))}
              </div>
            </div>
            <div className="mt-7 grid gap-5 lg:grid-cols-2 lg:gap-6">
              {[0, 1, 2, 3].map((i) => (
                <CampaignCardSkeleton key={i} />
              ))}
            </div>
          </div>
        </main>
      ) : (
        <main className="container-x py-10">
          <div className="h-[340px] w-full rounded-3xl skeleton-shimmer" />
          <div className="mt-12 grid gap-5 lg:grid-cols-2 lg:gap-6">
            {[0, 1, 2, 3].map((i) => (
              <CampaignCardSkeleton key={i} />
            ))}
          </div>
        </main>
      )}
    </div>
  );
}

export function RouteSuspenseFallback() {
  const { pathname } = useLocation();
  const { notifySuspending } = useContext(RouteReadinessContext);

  useEffect(() => {
    notifySuspending();
  }, [notifySuspending]);

  if (!ENABLE_DONDU_LOADING_OVERLAY) {
    return <PageSkeletonFallback pathname={pathname} />;
  }

  if (hasInitialPreloader()) {
    return null;
  }

  return <DonduLoadingOverlay title={getLoadingTitle(pathname)} />;
}

/**
 * Menjaga layar loading DonDu tetap tampil apabila resource halaman
 * (chunk JS, CSS, font, gambar eager, atau CSS background-image) belum selesai dimuat.
 */
export function ResourceLoadingGate({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [renderedPath, setRenderedPath] = useState<string | null>(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const activeRunRef = useRef(0);
  const hadSuspenseRef = useRef(false);

  const notifyRouteRendered = useCallback((path: string) => {
    setRenderedPath(path);
  }, []);

  const notifySuspending = useCallback(() => {
    hadSuspenseRef.current = true;
  }, []);

  useEffect(() => {
    if (renderedPath !== pathname) {
      return;
    }

    const runId = ++activeRunRef.current;
    let settled = false;
    const isInitialLoad = hasInitialPreloader();
    const keepImmediateOverlay = hadSuspenseRef.current && !isInitialLoad;
    hadSuspenseRef.current = false;

    if (keepImmediateOverlay) {
      setShowOverlay(true);
    }

    const debounceTimer =
      isInitialLoad || keepImmediateOverlay
        ? null
        : window.setTimeout(() => {
            if (!settled && activeRunRef.current === runId) {
              setShowOverlay(true);
            }
          }, SOFT_DEBOUNCE_MS);

    void waitForAllRouteResources().then(() => {
      settled = true;
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }

      if (activeRunRef.current !== runId) {
        return;
      }

      dismissInitialPreloader();
      setShowOverlay(false);
    });

    return () => {
      settled = true;
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [pathname, renderedPath]);

  const contextValue = useMemo(
    () => ({ notifyRouteRendered, notifySuspending }),
    [notifyRouteRendered, notifySuspending],
  );

  return (
    <RouteReadinessContext.Provider value={contextValue}>
      {children}
      {ENABLE_DONDU_LOADING_OVERLAY && showOverlay ? (
        <DonduLoadingOverlay title={getLoadingTitle(pathname)} />
      ) : null}
    </RouteReadinessContext.Provider>
  );
}
