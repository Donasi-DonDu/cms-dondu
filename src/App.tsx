import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import {
  ResourceLoadingGate,
  RouteReadyMarker,
  RouteSuspenseFallback,
} from "@/components/ui/ResourceLoadingGate";

const LandingPage = lazy(() => import("@/features/landing/pages/LandingPage"));
const CatalogPage = lazy(() => import("@/features/catalog/pages/CatalogPage"));
const DetailCatalogPage = lazy(() => import("@/features/catalog/pages/DetailCatalogPage"));
const SearchPage = lazy(() => import("@/features/catalog/pages/SearchPage"));
const SearchHistoryPage = lazy(() => import("@/features/catalog/pages/SearchHistoryPage"));
const HelpPage = lazy(() => import("@/features/help/pages/HelpPages"));
const HowToDonatePage = lazy(() => import("@/features/how-to-donate/pages/HowToDonatePage"));
const HowToFundraisePage = lazy(
  () => import("@/features/how-to-fundraise/pages/HowToFundraisePage"),
);

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage"));
const GoogleCallbackPage = lazy(() => import("@/features/auth/pages/GoogleCallbackPage"));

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
      <ResourceLoadingGate>
        <Suspense fallback={<RouteSuspenseFallback />}>
          <RouteReadyMarker />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/katalog" element={<CatalogPage />} />
            <Route path="/katalog/:id" element={<DetailCatalogPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/search/history" element={<SearchHistoryPage />} />
            <Route path="/cara-berdonasi" element={<HowToDonatePage />} />
            <Route path="/cara-menggalang-donasi" element={<HowToFundraisePage />} />
            <Route path="/bantuan" element={<HelpPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ResourceLoadingGate>
    </BrowserRouter>
  );
}

export default App;
