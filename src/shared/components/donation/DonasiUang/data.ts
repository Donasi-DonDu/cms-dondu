import type {
  PaymentMethod,
  PaymentMethodId,
  ProviderOption,
  Step,
} from "./types";

export const NOMINAL_OPTIONS = [
  10000,
  15000,
  20000,
  25000,
  30000,
  40000,
  50000,
  100000,
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "virtual-account",
    name: "Transfer Virtual Account",
    logos: [
      { alt: "BRIVA", src: "/images/payments/briva.svg" },
      { alt: "Livin", src: "/images/payments/livin.svg" },
      { alt: "BCA", src: "/images/payments/bca.svg" },
    ],
  },
  {
    id: "ewallet",
    name: "E - Wallet",
    logos: [{ alt: "GoPay", src: "/images/payments/gopay.svg" }],
  },
  {
    id: "qris",
    name: "Qris",
    logos: [{ alt: "QRIS", src: "/images/payments/qris.svg" }],
  },
];

export const PAYMENT_PROVIDERS: Record<
  Exclude<PaymentMethodId, "qris">,
  ProviderOption[]
> = {
  "virtual-account": [
    {
      id: "briva",
      label: "BRIVA",
      sublabel: "BRI Virtual Account",
      logoSrc: "/images/payments/briva.svg",
      actionText: "Pilih",
    },
    {
      id: "mandiriva",
      label: "Livin' by Mandiri",
      sublabel: "Mandiri Bill Payment",
      logoSrc: "/images/payments/livin.svg",
      actionText: "Pilih",
    },
    {
      id: "bcava",
      label: "BCA Virtual Account",
      sublabel: "Bank Central Asia",
      logoSrc: "/images/payments/bca.svg",
      actionText: "Pilih",
    },
    {
      id: "bniva",
      label: "BNI Virtual Account",
      sublabel: "Bank Negara Indonesia",
      logoSrc: "/images/payments/bca.svg",
      actionText: "Pilih",
    },
    {
      id: "permatava",
      label: "Permata Virtual Account",
      sublabel: "Bank Permata",
      logoSrc: "/images/payments/briva.svg",
      actionText: "Pilih",
    },
  ],
  ewallet: [
    {
      id: "gopay",
      label: "GoPay",
      sublabel: "Dompet Digital GoPay",
      logoSrc: "/images/payments/gopay.svg",
      actionText: "Pilih",
    },
  ],
};

export const STEP_TITLES: Record<Step, { title: string; desc: string }> = {
  1: {
    title: "Donasi Uang",
    desc: "Tentukan nominal bantuan yang ingin anda berikan.",
  },
  2: {
    title: "Kode Pembayaran",
    desc: "Silahkan menggunakan kode yang tertera untuk pembayaran",
  },
  3: {
    title: "Donasi Berhasil !",
    desc: "Terima kasih. Donasi kamu telah berhasil diproses dan tercatat pada campaign.",
  },
};

export const DISCLAIMER =
  "Dengan melakukan pembayaran, kamu menyetujui ketentuan layanan dan kebijakan privasi Dondu.";

/** Durasi default kadaluwarsa pembayaran jika API tidak mengembalikan `expired_at` (15 menit). */
export const PAYMENT_EXPIRY_SECONDS = 15 * 60;

/**
 * Versi rupiah penuh ("Rp 10.000") untuk nominal donasi.
 * Berbeda dari `formatRupiah` di `@/shared/utils/format` yang versi ringkas ("Rp 10 rb").
 */
export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}
