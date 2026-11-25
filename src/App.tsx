
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "@/features/landing/pages/LandingPage";
import CatalogPage from "@/features/catalog/pages/CatalogPage";
import DetailCatalogPage from "@/features/catalog/pages/DetailCatalogPage";
import SearchPage from "@/features/catalog/pages/SearchPage";
import SearchHistoryPage from "@/features/catalog/pages/SearchHistoryPage";
import HelpPage from "@/features/help/pages/HelpPages";

import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import GoogleCallbackPage from "@/features/auth/pages/GoogleCallbackPage";
import DashboardPage from "@/features/dashboard/pages/DashboardPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/katalog" element={<CatalogPage />} />
        <Route path="/katalog/:id" element={<DetailCatalogPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/history" element={<SearchHistoryPage />} />
        <Route path="/bantuan" element={<HelpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
