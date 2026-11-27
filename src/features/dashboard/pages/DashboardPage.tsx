import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {logout} from "@/features/auth/api";
import {STORAGE_KEYS} from "@/lib/constants";

import "@/features/auth/styles/auth.css";

export default function DashboardPage() {
    const navigate = useNavigate();
    const [userName, setUserName] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? (JSON.parse(raw) as { name: string }).name : null;
    } catch {
      return null;
    }
  });
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    setBusy(true);

    try {
      if (token) await logout(token);
    } catch {
      // Sesi tetap dibersihkan lokal meski panggilan ke server gagal.
    } finally {
      localStorage.removeItem(STORAGE_KEYS.token);
      localStorage.removeItem(STORAGE_KEYS.user);
      setUserName(null);
      navigate("/", { replace: true });
    }
  };

  return (
    <main className="auth-page flex min-h-screen items-center justify-center bg-[#fbfbfb] p-6">
      <div className="w-full max-w-md rounded-[20px] border border-[#e9edeb] bg-white p-8 text-center shadow-lg">
        <h1 className="text-xl font-bold text-[#06865d]">Dashboard</h1>
        <p className="mt-2 text-[14px] font-medium text-gray-700">
          Halo{userName ? `, ${userName}` : ""}!
        </p>
        <p className="mt-2 text-[13px] text-gray-600">
          Kamu berhasil masuk. Dashboard segera hadir.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate("/", { replace: true })}
            className="rounded-[9px] bg-[#06865d] px-6 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#05724f]"
          >
            Kembali ke Beranda
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={busy}
            className="rounded-[9px] border border-[#e9edeb] px-6 py-2.5 text-[13px] font-semibold text-gray-600 transition hover:bg-[#f5f7f6] disabled:opacity-60"
          >
            {busy ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </div>
    </main>
  );
}