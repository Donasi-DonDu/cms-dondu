import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "@/features/landing/pages/LandingPage";
import CatalogPage from "@/features/catalog/pages/CatalogPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import RegisterPage from "@/features/auth/pages/RegisterPage";
import AuthModal from "@/features/auth/components/AuthModal";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage AuthModal={AuthModal} />} />
        <Route path="/katalog" element={<CatalogPage AuthModal={AuthModal} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
