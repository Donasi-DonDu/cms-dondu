import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import { logout } from "@/features/auth/api";
import AuthModal from "@/features/auth/components/AuthModal";
import { Icon } from "@/shared/components/ui/Icon";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import {
  clearStoredSession,
  getStoredAuthUser,
  getStoredRefreshToken,
} from "@/shared/lib/auth";

export default function AccountSettingsPage() {
  const navigate = useNavigate();
  const user = getStoredAuthUser();

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    const refreshToken = getStoredRefreshToken();
    setLoggingOut(true);

    try {
      if (token) {
        await logout(token, refreshToken);
      }
    } catch {
      // Sesi tetap dibersihkan secara lokal jika request gagal.
    } finally {
      clearStoredSession();
      setLoggingOut(false);
      navigate("/");
    }
  };

  return (
    <AccountShell activeTab="settings">
      <div>
        <h2 className="text-[18px] font-semibold text-black">Pengaturan Akun</h2>
        <p className="mt-1 text-[14px] text-black/80">
          Kelola keamanan kata sandi dan sesi masuk akun Dondu kamu.
        </p>

        {notice && (
          <div
            role="status"
            className="mt-5 flex items-center gap-2.5 rounded-[12px] border border-brand-500/35 bg-[#edf9f6] px-4 py-3 text-[13px] font-medium text-brand-700"
          >
            <Icon name="check-circle" size={16} className="shrink-0 text-brand-500" />
            <span>{notice}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-4">
          <section className="group rounded-[14px] border border-black/35 bg-white p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_16px_32px_-18px_rgba(6,134,93,0.35)] sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#edf9f6] text-brand-500 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0">
                  <Icon name="user-circle" size={18} />
                </span>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-black">
                      Informasi Akun Terhubung
                    </h3>
                    <span className="rounded-full bg-[#edf9f6] px-2.5 py-0.5 text-[11px] font-medium text-brand-500">
                      Aktif
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-black/75">
                    {user?.name ?? "Pengguna Dondu"}
                    {user?.email ? ` · ${user.email}` : ""}
                  </p>
                </div>
              </div>

              <Link
                to="/profil"
                className="inline-flex shrink-0 items-center justify-center rounded-full border border-brand-500 px-5 py-2 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#edf9f6] hover:shadow-[0_8px_18px_-12px_rgba(6,134,93,0.5)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              >
                Kelola Profil
              </Link>
            </div>
          </section>

          <section className="group rounded-[14px] border border-black/35 bg-white p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_16px_32px_-18px_rgba(6,134,93,0.35)] sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#edf9f6] text-brand-500 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0">
                  <Icon name="lock" size={17} />
                </span>

                <div>
                  <h3 className="text-[15px] font-semibold text-black">
                    Keamanan Kata Sandi
                  </h3>
                  <p className="mt-1 max-w-[480px] text-[13px] leading-relaxed text-black/70">
                    Jaga keamanan akun dengan memperbarui kata sandi secara
                    berkala melalui verifikasi OTP ke email terdaftar.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-brand-500 bg-white px-5 py-2 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#edf9f6] hover:shadow-[0_8px_18px_-12px_rgba(6,134,93,0.5)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              >
                Ubah Kata Sandi
              </button>
            </div>
          </section>

          <section className="group rounded-[14px] border border-black/35 bg-white p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_16px_32px_-18px_rgba(6,134,93,0.35)] sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#fafafa] text-black/70 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0">
                  <Icon name="log-out" size={17} />
                </span>

                <div>
                  <h3 className="text-[15px] font-semibold text-black">
                    Sesi Login Perangkat
                  </h3>
                  <p className="mt-1 max-w-[480px] text-[13px] leading-relaxed text-black/70">
                    Keluar dari sesi aktif di perangkat ini untuk menjaga
                    privasi akun kamu.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="group/logout inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/35 bg-white px-5 py-2 text-[12.5px] font-medium text-black/75 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#ff0000] hover:bg-[#ff0000]/5 hover:text-[#ff0000] hover:shadow-[0_8px_18px_-12px_rgba(255,0,0,0.35)] active:translate-y-0 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              >
                <Icon
                  name="log-out"
                  size={15}
                  className="transition-transform duration-200 group-hover/logout:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/logout:translate-x-0"
                />
                {loggingOut ? "Keluar..." : "Keluar dari Akun"}
              </button>
            </div>
          </section>
        </div>
      </div>

      <AuthModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={(message) => setNotice(message)}
      />
    </AccountShell>
  );
}
