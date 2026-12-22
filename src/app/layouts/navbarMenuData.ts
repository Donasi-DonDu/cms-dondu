import type { IconName } from "@/shared/types";

export type NavbarMenu = "notif" | "profile" | null;

export interface ProfileNavItem {
  label: string;
  icon: IconName;
  to: string;
}

export const FUNDRAISER_REGISTRATION_ROUTE = "/pengajuan-penggalang-dana";

export function getFundraiserDestinationRoute(
  isRegisteredFundraiser: boolean,
): string {
  if (isRegisteredFundraiser) {
    // Sementara mengarah ke halaman daftar penggalang
    return FUNDRAISER_REGISTRATION_ROUTE;
  }

  return FUNDRAISER_REGISTRATION_ROUTE;
}

export const PROFILE_PRIMARY_LINKS: ProfileNavItem[] = [
  { label: "Profile Saya", icon: "user-circle", to: "/profil" },
  { label: "Riwayat Donasi", icon: "history", to: "/riwayat-donasi" },
  { label: "Donasi Tersimpan", icon: "bookmark", to: "/donasi-tersimpan" },
  {
    label: "Pengajuan Menjadi Penggalang Donasi",
    icon: "heart-hand",
    to: FUNDRAISER_REGISTRATION_ROUTE,
  },
];

export const PROFILE_SECONDARY_LINKS: ProfileNavItem[] = [
  {
    label: "Pengaturan Notifikasi",
    icon: "bell",
    to: "/pengaturan-notifikasi",
  },
  { label: "Pengaturan Akun", icon: "settings", to: "/pengaturan-akun" },
];

export const PROFILE_ACCOUNT_LINKS: ProfileNavItem[] = [
  ...PROFILE_PRIMARY_LINKS,
  ...PROFILE_SECONDARY_LINKS,
];

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";

  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";

  return (first + last).toUpperCase();
}