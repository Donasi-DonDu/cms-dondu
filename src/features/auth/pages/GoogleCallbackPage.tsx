import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { exchangeGoogleCode } from "@/features/auth/api";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import { ApiError, formatError } from "@/shared/lib/api-client";

import "@/features/auth/styles/auth.css";

/** Pesan galat khusus tukar kode: kode expired (60 dtk), sudah terpakai, atau tidak valid. */
const EXCHANGE_CODE_INVALID_MESSAGE =
  "Kode autentikasi Google tidak valid atau sudah kedaluwarsa. Silakan masuk ulang dengan Google.";

/** Pesan bila URL callback tidak membawa `code` sama sekali. */
const NO_CODE_MESSAGE =
  "Tautan masuk tidak lengkap atau sudah kedaluwarsa. Silakan coba lagi.";

/** Pesan umum untuk kode galat Google yang tidak terpetakan. */
const GOOGLE_ERROR_FALLBACK_MESSAGE =
  "Autentikasi Google gagal. Silakan coba lagi.";

/** Pesan ramah per kode galat `?error=` dari Google/backend. */
const GOOGLE_ERROR_MESSAGES: Record<string, string> = {
  account_inactive:
    "Akun kamu tidak aktif. Hubungi admin untuk mengaktifkan kembali akunmu.",
  google_authentication_failed:
    "Masuk dengan Google gagal. Silakan coba lagi atau gunakan email dan kata sandi.",
  access_denied: "Proses masuk dengan Google dibatalkan.",
};

function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export default function GoogleCallbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  // Kode callback bersifat sekali pakai: cegah pertukaran ganda
  // (React StrictMode menjalankan effect dua kali di lingkungan development).
  const exchangingRef = useRef(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);

    // Galat dari Google/backend sebelum kode terbit (mis. access_denied).
    // Prioritas pesan: kode error terpetakan > error_description > pesan umum.
    const errorCode = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");
    if (errorCode || errorDescription) {
      const mapped = errorCode ? GOOGLE_ERROR_MESSAGES[errorCode] : undefined;
      setError(
        mapped ||
          (errorDescription ? decodeParam(errorDescription) : null) ||
          GOOGLE_ERROR_FALLBACK_MESSAGE,
      );
      return;
    }

    if (exchangingRef.current) return;

    const code = searchParams.get("code");
    if (!code) {
      setError(NO_CODE_MESSAGE);
      return;
    }
    exchangingRef.current = true;

    // Tukar kode sekali pakai menjadi token secara langsung
    // (kode hanya berlaku 60 detik dan sekali pakai).
    exchangeGoogleCode(code)
      .then((response) => {
        const data = response.data;

        localStorage.setItem(STORAGE_KEYS.token, data.token);
        localStorage.setItem(
          STORAGE_KEYS.user,
          JSON.stringify({
            id: data.id,
            username: data.username,
            name: data.name,
            email: data.email,
            role: data.role,
            is_fundraiser: data.is_fundraiser,
          }),
        );

        navigate("/", { replace: true });
      })
      .catch((err: unknown) => {
        // Gagal koneksi (status 0) atau galat server: pesan sudah dinormalisasi
        // di api-client, tampilkan apa adanya.
        if (err instanceof ApiError && (err.status === 0 || err.status >= 500)) {
          setError(formatError(err));
          return;
        }
        // 4xx: kode sudah terpakai/kedaluwarsa/ditolak (401, 422).
        // formatError tidak dipakai karena pesan 401 dinormalisasi menjadi
        // teks kata sandi salah yang menyesatkan di konteks OAuth.
        setError(EXCHANGE_CODE_INVALID_MESSAGE);
      });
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
