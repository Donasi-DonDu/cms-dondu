
import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import { LoadingSpinner } from "@/components/Loading";

const CHUNK_RELOAD_KEY = "dondu:chunk-reload";

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
) {
  return lazy(async () => {
    try {
      const module = await importer();
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
      return module;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isChunkError = /failed to fetch|loading chunk/i.test(message);
      if (isChunkError && !sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
        window.location.reload();
      }
      throw error;
    }
  });
}

// Rute dimuat per-chunk supaya awal aplikasi ringan; fallback-nya LoadingState.
const LandingPage = lazyWithRetry(() => import("@/features/landing/pages/LandingPage"));
const CatalogPage = lazyWithRetry(() => import("@/features/catalog/pages/CatalogPage"));
const DetailCatalogPage = lazyWithRetry(
  () => import("@/features/catalog/pages/DetailCatalogPage"),
);
const SearchPage = lazyWithRetry(() => import("@/features/catalog/pages/SearchPage"));
const SearchHistoryPage = lazyWithRetry(
  () => import("@/features/catalog/pages/SearchHistoryPage"),
);
const HelpPage = lazyWithRetry(() => import("@/features/help/pages/HelpPages"));
const HowToDonatePage = lazyWithRetry(
  () => import("@/features/how-to-donate/pages/HowToDonatePage"),
);

const LoginPage = lazyWithRetry(() => import("@/features/auth/pages/LoginPage"));
const RegisterPage = lazyWithRetry(() => import("@/features/auth/pages/RegisterPage"));
const GoogleCallbackPage = lazyWithRetry(
  () => import("@/features/auth/pages/GoogleCallbackPage"),
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/katalog" element={<CatalogPage />} />
          <Route path="/katalog/:id" element={<DetailCatalogPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/search/history" element={<SearchHistoryPage />} />
          <Route path="/cara-berdonasi" element={<HowToDonatePage />} />
          <Route path="/bantuan" element={<HelpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
