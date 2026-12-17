import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  deleteProfile,
  getProfile,
  updateProfileBankAccount,
  type ProfileData,
} from "@/features/account/api/profileApi";
import { AccountShell } from "@/features/account/components/AccountShell";
import { logout } from "@/features/auth/api";
import AuthModal from "@/features/auth/components/AuthModal";
import { clearPendingGoogleRegistration } from "@/features/auth/utils/googleRegistration";
import { Icon } from "@/shared/components/ui/Icon";
import { Modal } from "@/shared/components/ui/Modal";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import { formatError, getApiFieldErrors } from "@/shared/lib/api-client";
import { getStoredAuthUser } from "@/shared/lib/auth";

function clearLocalSession(): void {
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.user);
  localStorage.removeItem(STORAGE_KEYS.tokenExpiresAt);
  clearPendingGoogleRegistration();
}

function formatBirthInfo(place: string | null, date: string | null): string {
  const formattedDate = date
    ? (() => {
        const parsed = new Date(date);
        return Number.isNaN(parsed.getTime())
          ? date
          : parsed.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            });
      })()
    : null;

  if (place && formattedDate) return `${place}, ${formattedDate}`;
  return place ?? formattedDate ?? "-";
}

export default function AccountSettingsPage() {
  const navigate = useNavigate();
  const storedUser = getStoredAuthUser();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // Modal ubah rekening bank
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountHolder, setBankAccountHolder] = useState("");
  const [savingBank, setSavingBank] = useState(false);
  const [bankError, setBankError] = useState<string | null>(null);
  const [bankFieldErrors, setBankFieldErrors] = useState<Record<string, string>>({});

  // Modal hapus akun permanen
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadProfile = async () => {
    setLoadingProfile(true);
    setProfileError(null);

    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err) {
      setProfileError(formatError(err));
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    let active = true;

    getProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setProfileError(null);
      })
      .catch((err) => {
        if (!active) return;
        setProfileError(formatError(err));
      })
      .finally(() => {
        if (!active) return;
        setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem(STORAGE_KEYS.token);
    setLoggingOut(true);

    try {
      if (token) {
        await logout(token);
      }
    } catch {
      // Sesi tetap dibersihkan secara lokal jika request gagal.
    } finally {
      clearLocalSession();
      setLoggingOut(false);
      navigate("/");
    }
  };

  const openBankModal = () => {
    setBankName(profile?.bank_account?.bank_name ?? "");
    setBankAccountNumber("");
    setBankAccountHolder(profile?.bank_account?.bank_account_holder ?? "");
    setBankError(null);
    setBankFieldErrors({});
    setIsBankModalOpen(true);
  };

  const closeBankModal = () => {
    if (savingBank) return;
    setIsBankModalOpen(false);
  };

  const handleSaveBankAccount = async (event: FormEvent) => {
    event.preventDefault();
    setBankError(null);

    const nextFieldErrors: Record<string, string> = {};
    const trimmedBankName = bankName.trim();
    const cleanedNumber = bankAccountNumber.trim().replace(/\s+/g, "");
    const trimmedHolder = bankAccountHolder.trim();

    if (!trimmedBankName) {
      nextFieldErrors.bank_name = "Nama bank wajib diisi.";
    }
    if (!cleanedNumber) {
      nextFieldErrors.bank_account_number = "Nomor rekening wajib diisi.";
    } else if (!/^\d{6,24}$/.test(cleanedNumber)) {
      nextFieldErrors.bank_account_number =
        "Nomor rekening hanya boleh berisi 6 sampai 24 digit angka.";
    }
    if (!trimmedHolder) {
      nextFieldErrors.bank_account_holder =
        "Nama pemilik rekening wajib diisi.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setBankFieldErrors(nextFieldErrors);
      return;
    }

    setBankFieldErrors({});
    setSavingBank(true);

    try {
      const updatedBank = await updateProfileBankAccount({
        bank_name: trimmedBankName,
        bank_account_number: cleanedNumber,
        bank_account_holder: trimmedHolder,
      });

      setProfile((prev) => (prev ? { ...prev, bank_account: updatedBank } : prev));
      setIsBankModalOpen(false);
      setNotice("Rekening bank utama berhasil diperbarui.");
    } catch (err) {
      const fields = getApiFieldErrors(err);
      if (Object.keys(fields).length > 0) {
        setBankFieldErrors(fields);
      }
      setBankError(formatError(err));
    } finally {
      setSavingBank(false);
    }
  };

  const openDeleteModal = () => {
    setDeletePassword("");
    setDeleteConfirmation("");
    setDeleteError(null);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (deletingAccount) return;
    setIsDeleteModalOpen(false);
  };

  const handleDeleteAccount = async (event: FormEvent) => {
    event.preventDefault();
    setDeleteError(null);

    const isGoogle = Boolean(profile?.is_google_account);

    if (isGoogle) {
      if (deleteConfirmation.trim() !== "HAPUS") {
        setDeleteError('Ketik "HAPUS" dengan huruf kapital untuk mengonfirmasi.');
        return;
      }
    } else if (!deletePassword) {
      setDeleteError("Masukkan kata sandi akun Anda untuk konfirmasi.");
      return;
    }

    setDeletingAccount(true);

    try {
      await deleteProfile(
        isGoogle
          ? { confirmation: "HAPUS" }
          : { password: deletePassword },
      );
      clearLocalSession();
      setIsDeleteModalOpen(false);
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(formatError(err));
    } finally {
      setDeletingAccount(false);
    }
  };

  const displayName = profile?.name ?? storedUser?.name ?? "Pengguna Dondu";
  const displayEmail = profile?.email ?? storedUser?.email ?? "";
  const isApprovedFundraiser = profile?.fundraiser_status === "approved";

  return (
    <AccountShell activeTab="settings">
      <div>
        <h2 className="text-[18px] font-semibold text-black">Pengaturan Akun</h2>
        <p className="mt-1 text-[14px] text-black/80">
          Kelola informasi autentikasi, identitas verifikasi, rekening bank, dan
          keamanan akun Dondu kamu.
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

        {profileError && (
          <div
            role="alert"
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
          >
            <span>Sebagian detail akun gagal dimuat: {profileError}</span>
            <button
              type="button"
              onClick={() => void loadProfile()}
              className="cursor-pointer font-semibold text-red-800 underline underline-offset-2 hover:text-red-900"
            >
              Muat Ulang
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-4">
          {/* Informasi Akun Terhubung */}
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
                    <span className="rounded-full bg-[#edf9f6] px-2.5 py-0.5 text-[11px] font-medium text-brand-700">
                      Aktif
                    </span>
                    {!loadingProfile && profile ? (
                      <span className="rounded-full border border-black/15 bg-[#f7f9f8] px-2.5 py-0.5 text-[11px] font-medium text-black/75">
                        {profile.is_google_account
                          ? "Akun Google"
                          : "Email & Kata Sandi"}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[13px] text-black/75">
                    {displayName}
                    {displayEmail ? ` · ${displayEmail}` : ""}
                  </p>
                </div>
              </div>

              <Link
                to="/profil"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-brand-500 px-5 py-2 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#edf9f6] hover:shadow-[0_8px_18px_-12px_rgba(6,134,93,0.5)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
              >
                Kelola Profil
              </Link>
            </div>
          </section>

          {/* Identitas Terverifikasi KTP */}
          {profile?.verified_identity && (
            <section className="group rounded-[14px] border border-black/35 bg-white p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_16px_32px_-18px_rgba(6,134,93,0.35)] sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#edf9f6] text-brand-500">
                  <Icon name="shield-check" size={18} />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-black">
                      Identitas Terverifikasi (KTP)
                    </h3>
                    <span className="rounded-full bg-[#edf9f6] px-2.5 py-0.5 text-[11px] font-medium text-brand-700">
                      Terverifikasi
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-black/70">
                    Data identitas berikut berasal dari verifikasi KTP fundraiser
                    dan tidak dapat diubah secara langsung.
                  </p>

                  <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-[10px] border border-black/15 bg-[#fafafa] px-3.5 py-2.5">
                      <dt className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                        Nama Sesuai KTP
                      </dt>
                      <dd className="mt-0.5 text-[13.5px] font-medium text-black">
                        {profile.verified_identity.full_name}
                      </dd>
                    </div>
                    <div className="rounded-[10px] border border-black/15 bg-[#fafafa] px-3.5 py-2.5">
                      <dt className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                        NIK
                      </dt>
                      <dd className="mt-0.5 font-mono text-[13.5px] font-medium text-black tabular-nums">
                        {profile.verified_identity.nik_masked}
                      </dd>
                    </div>
                    <div className="rounded-[10px] border border-black/15 bg-[#fafafa] px-3.5 py-2.5">
                      <dt className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                        Tempat, Tanggal Lahir
                      </dt>
                      <dd className="mt-0.5 text-[13.5px] font-medium text-black">
                        {formatBirthInfo(
                          profile.verified_identity.birth_place,
                          profile.verified_identity.birth_date,
                        )}
                      </dd>
                    </div>
                    {profile.verified_identity.registration_number && (
                      <div className="rounded-[10px] border border-black/15 bg-[#fafafa] px-3.5 py-2.5">
                        <dt className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                          Nomor Registrasi
                        </dt>
                        <dd className="mt-0.5 font-mono text-[13.5px] font-medium text-black tabular-nums">
                          {profile.verified_identity.registration_number}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
            </section>
          )}

          {/* Rekening Bank Utama Fundraiser */}
          {(isApprovedFundraiser || profile?.bank_account) && (
            <section className="group rounded-[14px] border border-black/35 bg-white p-5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-brand-500/60 hover:shadow-[0_16px_32px_-18px_rgba(6,134,93,0.35)] sm:p-6 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#edf9f6] text-brand-500">
                    <Icon name="wallet" size={18} />
                  </span>

                  <div>
                    <h3 className="text-[15px] font-semibold text-black">
                      Rekening Bank Utama
                    </h3>
                    {profile?.bank_account ? (
                      <div className="mt-1.5 space-y-0.5 text-[13px] text-black/80">
                        <p className="font-medium text-black">
                          {profile.bank_account.bank_name} ·{" "}
                          <span className="font-mono tabular-nums">
                            {profile.bank_account.account_number_masked}
                          </span>
                        </p>
                        <p className="text-black/70">
                          Atas nama {profile.bank_account.bank_account_holder}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-1 text-[13px] text-black/70">
                        Belum ada rekening bank utama yang tersimpan untuk
                        pencairan dana.
                      </p>
                    )}
                    <p className="mt-2 text-[12px] text-black/55">
                      Perubahan rekening tidak dapat dilakukan jika masih ada
                      pengajuan pencairan dana yang berstatus pending.
                    </p>
                  </div>
                </div>

                {isApprovedFundraiser && (
                  <button
                    type="button"
                    onClick={openBankModal}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-brand-500 bg-white px-5 py-2 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#edf9f6] hover:shadow-[0_8px_18px_-12px_rgba(6,134,93,0.5)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
                  >
                    Ubah Rekening Bank
                  </button>
                )}
              </div>
            </section>
          )}

          {/* Keamanan Kata Sandi */}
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
                    {profile?.is_google_account
                      ? "Akun ini masuk menggunakan Google OAuth sehingga keamanan login dikelola melalui akun Google Anda."
                      : "Jaga keamanan akun dengan memperbarui kata sandi secara berkala melalui verifikasi OTP ke email terdaftar."}
                  </p>
                </div>
              </div>

              {loadingProfile ? (
                <span className="text-[12.5px] text-black/50" role="status">
                  Memeriksa...
                </span>
              ) : profile?.is_google_account ? (
                <span className="inline-flex shrink-0 items-center rounded-full border border-black/15 bg-[#f7f9f8] px-4 py-1.5 text-[12px] font-medium text-black/65">
                  Dikelola Google
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-brand-500 bg-white px-5 py-2 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#edf9f6] hover:shadow-[0_8px_18px_-12px_rgba(6,134,93,0.5)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
                >
                  Ubah Kata Sandi
                </button>
              )}
            </div>
          </section>

          {/* Sesi Login Perangkat */}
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

          {/* Hapus Akun Permanen */}
          <section className="rounded-[14px] border border-red-200 bg-red-50/40 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-red-100 text-red-700">
                  <Icon name="close" size={16} />
                </span>

                <div>
                  <h3 className="text-[15px] font-semibold text-red-900">
                    Hapus Akun Permanen
                  </h3>
                  <p className="mt-1 max-w-[500px] text-[13px] leading-relaxed text-red-800/85">
                    Menghapus akun akan menonaktifkan akses Anda secara
                    permanen. Penghapusan ditolak jika masih terdapat campaign
                    aktif atau pencairan dana yang sedang diproses.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={loadingProfile}
                onClick={openDeleteModal}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-red-300 bg-white px-5 py-2 text-[12.5px] font-semibold text-red-700 transition-all duration-200 hover:border-red-600 hover:bg-red-600 hover:text-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Hapus Akun
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Modal Ubah Kata Sandi */}
      <AuthModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        onSuccess={(message) => setNotice(message)}
      />

      {/* Modal Ubah Rekening Bank */}
      <Modal
        isOpen={isBankModalOpen}
        onClose={closeBankModal}
        label="Ubah Rekening Bank Utama"
        className="max-w-[480px] rounded-[20px] p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[18px] font-semibold text-black">
              Ubah Rekening Bank Utama
            </h3>
            <p className="mt-1 text-[13px] text-black/70">
              Masukkan detail rekening bank aktif atas nama pemilik yang sesuai.
            </p>
          </div>
          <button
            type="button"
            onClick={closeBankModal}
            aria-label="Tutup modal rekening bank"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-black/60 transition hover:bg-black/5 hover:text-black"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleSaveBankAccount} className="mt-5 space-y-4" noValidate>
          {bankError && (
            <div
              role="alert"
              className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
            >
              {bankError}
            </div>
          )}

          <div>
            <label
              htmlFor="bank-name-input"
              className="mb-1.5 block text-[12px] font-medium text-black/75"
            >
              Nama Bank
            </label>
            <input
              id="bank-name-input"
              type="text"
              placeholder="Contoh: BCA, BRI, BNI, Mandiri"
              value={bankName}
              onChange={(event) => {
                setBankName(event.target.value);
                if (bankFieldErrors.bank_name) {
                  setBankFieldErrors((prev) => ({ ...prev, bank_name: "" }));
                }
              }}
              disabled={savingBank}
              aria-invalid={Boolean(bankFieldErrors.bank_name)}
              className="h-[44px] w-full rounded-[10px] border border-black/30 bg-white px-3.5 text-[14px] text-black outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            {bankFieldErrors.bank_name && (
              <p className="mt-1 text-[12px] text-red-600" role="alert">
                {bankFieldErrors.bank_name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bank-number-input"
              className="mb-1.5 block text-[12px] font-medium text-black/75"
            >
              Nomor Rekening Baru
            </label>
            <input
              id="bank-number-input"
              type="text"
              inputMode="numeric"
              placeholder="Masukkan nomor rekening lengkap"
              value={bankAccountNumber}
              onChange={(event) => {
                setBankAccountNumber(event.target.value);
                if (bankFieldErrors.bank_account_number) {
                  setBankFieldErrors((prev) => ({
                    ...prev,
                    bank_account_number: "",
                  }));
                }
              }}
              disabled={savingBank}
              aria-invalid={Boolean(bankFieldErrors.bank_account_number)}
              className="h-[44px] w-full rounded-[10px] border border-black/30 bg-white px-3.5 text-[14px] text-black outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            {bankFieldErrors.bank_account_number && (
              <p className="mt-1 text-[12px] text-red-600" role="alert">
                {bankFieldErrors.bank_account_number}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="bank-holder-input"
              className="mb-1.5 block text-[12px] font-medium text-black/75"
            >
              Nama Pemilik Rekening
            </label>
            <input
              id="bank-holder-input"
              type="text"
              placeholder="Sesuai buku tabungan / rekening"
              value={bankAccountHolder}
              onChange={(event) => {
                setBankAccountHolder(event.target.value);
                if (bankFieldErrors.bank_account_holder) {
                  setBankFieldErrors((prev) => ({
                    ...prev,
                    bank_account_holder: "",
                  }));
                }
              }}
              disabled={savingBank}
              aria-invalid={Boolean(bankFieldErrors.bank_account_holder)}
              className="h-[44px] w-full rounded-[10px] border border-black/30 bg-white px-3.5 text-[14px] text-black outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            {bankFieldErrors.bank_account_holder && (
              <p className="mt-1 text-[12px] text-red-600" role="alert">
                {bankFieldErrors.bank_account_holder}
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeBankModal}
              disabled={savingBank}
              className="cursor-pointer rounded-full border border-black/25 bg-white px-4 py-2 text-[13px] font-medium text-black/75 transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={savingBank}
              className="cursor-pointer rounded-full bg-brand-500 px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingBank ? "Menyimpan..." : "Simpan Rekening"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Hapus Akun */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        label="Konfirmasi Hapus Akun Permanen"
        className="max-w-[460px] rounded-[20px] p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[18px] font-semibold text-red-900">
              Konfirmasi Hapus Akun
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-black/75">
              Tindakan ini bersifat permanen. Setelah dihapus, akun Anda tidak
              dapat dipulihkan lagi.
            </p>
          </div>
          <button
            type="button"
            onClick={closeDeleteModal}
            aria-label="Tutup modal hapus akun"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-black/60 transition hover:bg-black/5 hover:text-black"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <form onSubmit={handleDeleteAccount} className="mt-5 space-y-4" noValidate>
          {deleteError && (
            <div
              role="alert"
              className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700"
            >
              {deleteError}
            </div>
          )}

          {profile?.is_google_account ? (
            <div>
              <label
                htmlFor="delete-confirm-input"
                className="mb-1.5 block text-[12.5px] font-medium text-black/80"
              >
                Ketik <span className="font-bold text-red-700">HAPUS</span> untuk
                melanjutkan penghapusan akun Google ini
              </label>
              <input
                id="delete-confirm-input"
                type="text"
                autoComplete="off"
                placeholder="Ketik HAPUS"
                value={deleteConfirmation}
                onChange={(event) => {
                  setDeleteConfirmation(event.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                disabled={deletingAccount}
                className="h-[44px] w-full rounded-[10px] border border-red-300 bg-white px-3.5 text-[14px] text-black outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="delete-password-input"
                className="mb-1.5 block text-[12.5px] font-medium text-black/80"
              >
                Masukkan Kata Sandi Akun
              </label>
              <input
                id="delete-password-input"
                type="password"
                autoComplete="current-password"
                placeholder="Kata sandi saat ini"
                value={deletePassword}
                onChange={(event) => {
                  setDeletePassword(event.target.value);
                  if (deleteError) setDeleteError(null);
                }}
                disabled={deletingAccount}
                className="h-[44px] w-full rounded-[10px] border border-red-300 bg-white px-3.5 text-[14px] text-black outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={closeDeleteModal}
              disabled={deletingAccount}
              className="cursor-pointer rounded-full border border-black/25 bg-white px-4 py-2 text-[13px] font-medium text-black/75 transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={deletingAccount}
              className="cursor-pointer rounded-full bg-red-600 px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletingAccount ? "Menghapus..." : "Ya, Hapus Akun"}
            </button>
          </div>
        </form>
      </Modal>
    </AccountShell>
  );
}
