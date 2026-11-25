
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import LandingPage from "@/features/landing/pages/LandingPage";
import CatalogPage from "@/features/catalog/pages/CatalogPage";
import DetailCatalogPage from "@/features/catalog/pages/DetailCatalogPage";
import SearchPage from "@/features/catalog/pages/SearchPage";
import SearchHistoryPage from "@/features/catalog/pages/SearchHistoryPage";
import HelpPage from "@/features/help/pages/HelpPages";
import HowToDonatePage from "@/features/how-to-donate/pages/HowToDonatePage";

import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import GoogleCallbackPage from "@/features/auth/pages/GoogleCallbackPage";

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
    </BrowserRouter>
  );
}

export default App;
