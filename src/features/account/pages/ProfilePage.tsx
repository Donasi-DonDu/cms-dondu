import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";

import { getUserInitials } from "@/app/layouts/navbarMenuData";
import { AccountShell } from "@/features/account/components/AccountShell";
import {
  getProfile,
  updateProfile,
  updateProfileAvatar,
  type ProfileData,
} from "@/features/account/api/profileApi";
import { Icon } from "@/shared/components/ui/Icon";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { getStoredAuthUser } from "@/shared/lib/auth";
import { formatError, getApiFieldErrors } from "@/shared/lib/api-client";

const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

interface ProfileField {
  label: string;
  value: string;
  isHighlighted?: boolean;
}

const ACCOUNT_STATUS_LABELS: Record<string, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
  under_review: "Dalam Review",
};

function formatDate(value?: string | null): string {
  if (!value) return "1 Januari 2026";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "1 Januari 2026";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function ProfilePage() {
  const storedUser = getStoredAuthUser();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: "", phone: "" });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [avatarNotice, setAvatarNotice] = useState("");
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const avatarUrl = profile?.avatar ?? storedUser?.avatar ?? null;
  const showAvatarImage =
    Boolean(avatarUrl) && failedAvatarUrl !== avatarUrl;

  useEffect(() => {
    const controller = new AbortController();

    getProfile()
      .then((data) => {
        if (controller.signal.aborted) return;
        setProfile(data);
        setForm({
          name: data.name,
          phone: data.phone ?? "",
        });
      })
      .catch(() => {
        // Tanpa token/offline → tampilkan data lokal sebagai gantinya.
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const displayName =
    profile?.name ?? storedUser?.name ?? "Ani Rahmawati";
  const displayEmail =
    profile?.email ?? storedUser?.email ?? "yourmail@gmail.com";
  const initials = getUserInitials(displayName);
  const statusLabel =
    !profile || profile.account_status === "active"
      ? "Terverifikasi"
      : (ACCOUNT_STATUS_LABELS[profile.account_status] ?? "Terverifikasi");

  const fields: ProfileField[] = [
    {
      label: "NAMA LENGKAP",
      value: displayName,
    },
    {
      label: "STATUS AKUN",
      value:
        ACCOUNT_STATUS_LABELS[profile?.account_status ?? ""] ?? "Terverifikasi",
      isHighlighted: true,
    },
    {
      label: "EMAIL",
      value: displayEmail,
    },
    {
      label: "PERAN",
      value:
        profile?.role === "admin"
          ? "Admin"
          : profile?.fundraiser_status === "approved" ||
              storedUser?.is_fundraiser
            ? "Penggalang Dana"
            : "Pendonasi",
    },
    {
      label: "NOMOR TELEPON",
      value: profile?.phone ?? storedUser?.phone ?? "0888-8888-8888",
    },
    {
      label: "BERGABUNG SEJAK",
      value: formatDate(profile?.created_at ?? storedUser?.created_at),
    },
  ];

  const isFundraiser =
    profile?.role === "admin" ||
    profile?.fundraiser_status === "approved" ||
    Boolean(storedUser?.is_fundraiser);

  const handleEditToggle = () => {
    setFormError("");
    setFieldErrors({});
    setIsEditing((prev) => !prev);
  };

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadingAvatar) return;

    setAvatarError("");
    setAvatarNotice("");

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarError("Format foto profil harus JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarError("Ukuran foto profil maksimal 5 MB.");
      return;
    }

    setUploadingAvatar(true);

    try {
      const updated = await updateProfileAvatar(file);
      setProfile(updated);
      setAvatarNotice("Foto profil berhasil diperbarui.");
    } catch (error) {
      setAvatarError(formatError(error));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
    };

    if (!payload.name) {
      setFieldErrors({ name: "Nama lengkap wajib diisi." });
      return;
    }

    setSaving(true);
    setFormError("");
    setFieldErrors({});

    try {
      const updated = await updateProfile(payload);
      setProfile(updated);
      setIsEditing(false);
    } catch (error) {
      setFieldErrors(getApiFieldErrors(error));
      setFormError(formatError(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountShell activeTab="profile">
      <section aria-labelledby="profile-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              id="profile-heading"
              className="text-[18px] font-semibold text-black"
            >
              Informasi Akun
            </h2>
            <p className="mt-1 text-[14px] text-black/80">
              Informasi identitas dan status akun pendonasi.
            </p>
          </div>

          <button
            type="button"
            onClick={handleEditToggle}
            disabled={loading}
            className="cursor-pointer rounded-full border border-brand-500 px-4 py-1.5 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:bg-[#edf9f6] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {isEditing ? "Batal" : "Ubah Data"}
          </button>
        </div>

        {/* Kartu identitas: avatar, status verifikasi, nama lengkap, email */}
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-[10px] border border-black/35 bg-white px-5 py-4">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploadingAvatar || loading}
            aria-label={
              avatarUrl ? "Ganti foto profil" : "Unggah foto profil"
            }
            className="group relative shrink-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-wait disabled:opacity-70"
          >
            <span className="grid size-[64px] place-items-center overflow-hidden rounded-full bg-black/[0.06] text-[18px] font-bold text-brand-500">
              {avatarUrl && showAvatarImage ? (
                <img
                  src={avatarUrl}
                  alt={`Foto profil ${displayName}`}
                  className="size-full object-cover"
                  onError={() => setFailedAvatarUrl(avatarUrl)}
                />
              ) : (
                <span aria-hidden="true">{initials}</span>
              )}
            </span>
            <span
              className="absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-full border-2 border-white bg-brand-500 text-white shadow-sm transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
              aria-hidden="true"
            >
              {uploadingAvatar ? (
                <span className="size-3 animate-spin rounded-full border-2 border-white border-t-transparent motion-reduce:animate-none" />
              ) : (
                <Icon name="camera" size={12} />
              )}
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#06865D]">
              <Icon name="shield-check" size={14} />
              {statusLabel}
            </span>
            <p className="mt-0.5 truncate text-[18px] font-bold text-black">
              {displayName}
            </p>
            <p className="truncate text-[14px] text-black/50">{displayEmail}</p>
          </div>

          <div className="flex flex-col items-start gap-1 sm:items-end">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadingAvatar || loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-brand-500 px-4 py-1.5 text-[12.5px] font-medium text-brand-500 transition-all duration-200 hover:bg-[#edf9f6] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <Icon name="camera" size={14} />
              {uploadingAvatar
                ? "Mengunggah..."
                : avatarUrl
                  ? "Ganti Foto"
                  : "Unggah Foto"}
            </button>
            <span className="text-[11px] text-black/50">
              JPG, PNG, WEBP · Maks 5 MB
            </span>
          </div>

          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => void handleAvatarChange(event)}
          />
        </div>

        {avatarError && (
          <p
            role="alert"
            className="mt-3 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600"
          >
            {avatarError}
          </p>
        )}

        {avatarNotice && (
          <p
            role="status"
            className="mt-3 rounded-[10px] border border-brand-500/30 bg-[#edf9f6] px-4 py-3 text-[13px] text-brand-600"
          >
            {avatarNotice}
          </p>
        )}

        {isEditing ? (
          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            {formError && (
              <p
                role="alert"
                className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-600"
              >
                {formError}
              </p>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:gap-x-8 lg:gap-y-5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                  Nama Lengkap
                </span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="h-[46px] rounded-[10px] border border-black/35 bg-white px-4 text-[14px] text-black outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />
                {fieldErrors.name && (
                  <span className="text-[12px] text-red-600">
                    {fieldErrors.name}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                  Nomor Telepon
                </span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, phone: event.target.value }))
                  }
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className="h-[46px] rounded-[10px] border border-black/35 bg-white px-4 text-[14px] text-black outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                />
                {fieldErrors.phone && (
                  <span className="text-[12px] text-red-600">
                    {fieldErrors.phone}
                  </span>
                )}
              </label>
            </div>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-full bg-brand-500 px-6 py-2.5 text-[13px] font-medium text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-x-8 lg:gap-y-5">
            {loading ? (
              <p className="text-[13px] text-black/60" role="status">
                Memuat profil...
              </p>
            ) : (
              fields.map((field) => (
                <div
                  key={field.label}
                  className="flex min-h-[70px] flex-col justify-center rounded-[10px] border border-black/35 bg-white px-5 py-3.5 transition-all duration-250 ease-out hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-[0_8px_20px_-12px_rgba(6,134,93,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                    {field.label}
                  </span>
                  {field.isHighlighted ? (
                    <span className="mt-0.5 inline-flex items-center gap-2 text-[14px] font-semibold text-[#06865D]">
                      <span
                        className="relative flex h-2.5 w-2.5 shrink-0"
                        aria-hidden="true"
                      >
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#06865D]/45 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-[#06865D] ring-2 ring-[#06865D]/20 motion-reduce:animate-none" />
                      </span>
                      {field.value}
                    </span>
                  ) : (
                    <span className="mt-0.5 text-[14px] font-medium text-black">
                      {field.value}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {!isEditing && !loading && !isFundraiser && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-black/15 bg-[#F5F5F5] px-5 py-4 lg:mt-5">
            <div>
              <p className="text-[14px] font-semibold text-black">
                Ingin menjadi Penggalang Dana?
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-black/60">
                Lengkapi proses verifikasi identitas untuk mendapatkan akses
                membuat Open Donasi.
              </p>
            </div>

            <Link
              to="/pengajuan-penggalang-dana"
              className="shrink-0 cursor-pointer rounded-[8px] bg-brand-500 px-5 py-2.5 text-center text-[14px] font-semibold text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Mulai Verifikasi
            </Link>
          </div>
        )}

        <ScrollReveal direction="up" delayMs={120} className="mt-6">
          <p className="text-[12px] leading-relaxed text-black/50">
            Email tidak dapat diubah dari halaman ini. Perubahan email atau
            status akun memerlukan konfirmasi ulang.
          </p>
        </ScrollReveal>
      </section>
    </AccountShell>
  );
}
