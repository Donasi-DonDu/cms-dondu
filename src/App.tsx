
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import LandingPage from "@/features/landing/pages/LandingPage";
import CatalogPage from "@/features/catalog/pages/CatalogPage";
import SearchPage from "@/features/catalog/pages/SearchPage";
import SearchHistoryPage from "@/features/catalog/pages/SearchHistoryPage";

import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import AuthModal from "@/features/auth/components/AuthModal";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route
          path="/"
          element={<LandingPage AuthModal={AuthModal} />}
        />

        {/* Katalog Donasi */}
        <Route
          path="/katalog"
          element={<CatalogPage AuthModal={AuthModal} />}
        />

        {/* Search */}
        <Route
          path="/search"
          element={<SearchPage />}
        />

        {/* Search History */}
        <Route
          path="/search/history"
          element={<SearchHistoryPage />}
        />

        {/* Authentication */}
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        {/* Halaman tidak ditemukan */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
