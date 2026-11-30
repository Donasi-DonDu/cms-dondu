import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { STORAGE_KEYS } from "@/shared/constants/storage";

import "@/features/auth/styles/auth.css";

interface StoredUser {
  name: string;
  username?: string | null;
  email?: string;
  role?: string;
}

function decodeParam(value: string): string {
  try {
    const decoded = decodeURIComponent(value);
    return decoded.includes("%") ? decodeURIComponent(decoded) : decoded;
  } catch {
    return value;
  }
}

function resolveGoogleUser(
  userParam: string | null,
  token: string,
): StoredUser | null {
  for (const candidate of userParam
    ? [userParam, decodeParam(userParam)]
    : []) {
    try {
      const parsed = JSON.parse(candidate) as Partial<StoredUser> &
        Record<string, unknown>;
      const name =
        (typeof parsed.name === "string" && parsed.name) ||
        (typeof parsed.username === "string" && parsed.username) ||
        (typeof parsed.email === "string" && parsed.email.split("@")[0]) ||
        "";

      if (name) return { ...parsed, name } as StoredUser;
    } catch {
    }
  }

  if (userParam) {
    const plain = decodeParam(userParam).trim();
    if (plain && !plain.includes("{")) return { name: plain };
  }

  try {
    const payload = token.split(".")[1];
    if (!payload) return null;

    const data = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as Record<string, unknown>;

    const email = typeof data.email === "string" ? data.email : undefined;
    const name =
      (typeof data.name === "string" && data.name) ||
      (typeof data.username === "string" && data.username) ||
      (email && email.split("@")[0]) ||
      "";

    return name ? ({ ...data, name, email } as StoredUser) : null;
  } catch {
    return null;
  }
}

export default function GoogleCallbackPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

 useEffect(() => {
   const searchParams = new URLSearchParams(location.search);
   const token = searchParams.get("token");

   if (token) {
     localStorage.setItem(STORAGE_KEYS.token, token);

     const user = resolveGoogleUser(searchParams.get("user"), token);
     if (user) {
       localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
     }

     navigate("/", { replace: true });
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
