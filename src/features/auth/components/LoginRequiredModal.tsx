import { Link, useLocation, useNavigate } from "react-router-dom";

import heroImage from "@/assets/images/hero.png";
import { redirectToGoogle } from "@/features/auth/api";
import {
  AuthDivider,
  GoogleAuthButton,
} from "@/features/auth/components/GoogleAuthButton";

import { Modal } from "@/shared/components/ui/Modal";

import "@/features/auth/styles/auth.css";

interface LoginRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  action?: string;
}

export function LoginRequiredModal({
  isOpen,
  onClose,
  title = "Login diperlukan",
  action = "memberikan komentar",
}: LoginRequiredModalProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = () => {
    navigate("/login", {
      state: { from: `${location.pathname}${location.search}` },
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label={title}
      className="auth-modal"
      scrollBody
    >
      <div className="grid min-h-0 flex-1 lg:grid-cols-2">
        {/* Konten kiri */}
        <div className="flex min-h-0 flex-col justify-center overflow-y-auto px-[clamp(22px,3vw,44px)] pb-[clamp(24px,3vw,40px)] pt-14 lg:pt-[clamp(24px,3vw,40px)]">
          <div>
            <h2 className="text-[clamp(24px,2vw,34px)] font-semibold leading-tight text-[#06865d]">
              {title}
            </h2>

            <p className="mt-3 text-[clamp(13px,0.78vw,15px)] leading-[1.7] text-[#171717]">
              Anda perlu masuk ke akun DonDu terlebih dahulu untuk{" "}
              <strong className="font-semibold">{action}</strong>.
            </p>

            <button
              type="button"
              onClick={handleLogin}
              className="mt-[clamp(20px,2vw,30px)] h-[clamp(40px,2.35vw,45px)] w-full rounded-[9px] bg-[#06865d] text-[clamp(12.5px,0.7vw,13px)] font-semibold text-white transition hover:bg-[#05724f] active:scale-[0.99]"
            >
              Masuk
            </button>

            <AuthDivider />

            <GoogleAuthButton onClick={redirectToGoogle} />

            <div className="mt-[clamp(14px,1.8vh,22px)] flex items-center justify-center gap-2 text-[12px]">
              <span className="text-[#222]">Belum Memiliki akun?</span>

              <Link
                to="/register"
                viewTransition
                className="font-semibold text-[#06865d] hover:underline"
              >
                Daftar
              </Link>
            </div>

            <p className="mt-4 text-center text-[11px] leading-[15px] text-[#6b7280]">
              Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
              ketentuan layanan yang berlaku.
            </p>
          </div>
        </div>

        {/* Foto kanan (desktop): gradasi putih pudar menyatu dengan panel, fokus ke kotak donasi */}
        <div className="relative hidden min-h-0 lg:block">
          <img
            src={heroImage}
            alt="Orang memegang kotak donasi"
            width={1920}
            height={1027}
            className="absolute inset-0 h-full w-full object-cover object-[30%_50%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.98)_0%,rgba(255,255,255,0.7)_12%,rgba(255,255,255,0.25)_35%,rgba(255,255,255,0)_60%)]"
          />
        </div>
      </div>

      {/* Tombol tutup di pojok kanan atas panel (di atas foto pada desktop) */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup"
        className="absolute right-[clamp(12px,1.5vw,20px)] top-[clamp(12px,1.5vw,20px)] z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#171717] text-[#171717] transition hover:bg-white"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </Modal>
  );
}

export default LoginRequiredModal;
