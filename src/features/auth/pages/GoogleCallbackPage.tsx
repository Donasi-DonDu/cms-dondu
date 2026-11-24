import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { STORAGE_KEYS } from "@/lib/constants";

export default function GoogleCallbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const searchParams = new URLSearchParams(location.search);
  const token = searchParams.get("token");

  if (token) {
    localStorage.setItem(STORAGE_KEYS.token, token);

    const userParam = searchParams.get("user");
    if (userParam) {
      try {
        localStorage.setItem(STORAGE_KEYS.user, userParam);
      } catch {
        // Abaikan jika bukan JSON string
      }
    }

    navigate("/dashboard", { replace: true });
    return;
  }

  // Tidak ada token: tampilkan galat dari backend / Google
  const errorParam =
    searchParams.get("error_description") || searchParams.get("error");
  setError(
    errorParam || "Sesi autentikasi tidak ditemukan. Silakan coba lagi.",
  );
}, [location.search, navigate]);

  return (
    <main className="auth-page flex min-h-screen items-center justify-center bg-[#fbfbfb] p-6">
      <div className="w-full max-w-md rounded-[20px] border border-[#e9edeb] bg-white p-8 text-center shadow-lg">
        {error ? (
          <div>
            <h2 className="text-xl font-bold text-red-600">Autentikasi Gagal</h2>
            <p className="mt-2 text-[13px] text-gray-600">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/login", { replace: true })}
              className="mt-6 rounded-[9px] bg-[#06865d] px-6 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#05724f]"
            >
              Kembali ke Login
            </button>
          </div>
        ) : (
          <div>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#06865d] border-t-transparent" />
            <p className="mt-4 text-[14px] font-medium text-gray-700">
              Menghubungkan dengan Google...
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
