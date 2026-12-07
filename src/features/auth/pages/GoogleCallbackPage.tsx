import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { exchangeGoogleCode } from "@/features/auth/api";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import { ApiError, formatError } from "@/shared/lib/api-client";

import "@/features/auth/styles/auth.css";

/** Pesan galat khusus tukar kode: kode expired (60 dtk), sudah terpakai, atau tidak valid. */
const EXCHANGE_CODE_INVALID_MESSAGE =
  "Kode autentikasi Google tidak valid atau sudah kedaluwarsa. Silakan masuk ulang dengan Google.";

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
    const errorParam =
      searchParams.get("error_description") || searchParams.get("error");
    if (errorParam) {
      setError(decodeParam(errorParam));
      return;
    }

    const code = searchParams.get("code");
    if (!code || exchangingRef.current) return;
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
        // status 0 = gagal koneksi (pesan sudah dinormalisasi di api-client).
        setError(
          err instanceof ApiError && err.status === 0
            ? formatError(err)
            : EXCHANGE_CODE_INVALID_MESSAGE,
        );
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
