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

/** Nominal donasi minimum yang diterima (sinkron dengan preset terkecil). */
export const MIN_DONATION_AMOUNT = 10000;

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "virtual-account",
    name: "Transfer Virtual Account",
    logos: [
      { alt: "BRIVA", src: "/images/payments/briva.svg" },
      { alt: "Livin", src: "/images/payments/livin.svg" },
      { alt: "BCA", src: "/images/payments/bca.svg" },
      { alt: "BNI", src: "/images/payments/bni.svg" },
      { alt: "Permata", src: "/images/payments/permata.svg" },
    ],
  },
  {
    id: "ewallet",
    name: "E - Wallet",
    logos: [
      { alt: "GoPay", src: "/images/payments/gopay.svg" },
      { alt: "ShopeePay", src: "/images/payments/shopeepay.svg" },
      { alt: "DANA", src: "/images/payments/dana.svg" },
      { alt: "OVO", src: "/images/payments/ovo.svg" },
    ],
  },
  {
    id: "qris",
    name: "Qris",
    logos: [{ alt: "QRIS", src: "/images/payments/qris.svg" }],
  },
  {
    id: "retail",
    name: "Gerai Ritel",
    logos: [
      { alt: "Indomaret", src: "/images/payments/indomaret.svg" },
      { alt: "Alfamart", src: "/images/payments/alfamart.svg" },
    ],
  },
  {
    id: "paylater",
    name: "PayLater",
    logos: [
      { alt: "Akulaku", src: "/images/payments/akulaku.svg" },
      { alt: "Kredivo", src: "/images/payments/kredivo.svg" },
    ],
  },
  {
    id: "direct-debit",
    name: "Direct Debit",
    logos: [{ alt: "KlikPay", src: "/images/payments/klikpay.svg" }],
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
      logoSrc: "/images/payments/bni.svg",
      actionText: "Pilih",
    },
    {
      id: "permatava",
      label: "Permata Virtual Account",
      sublabel: "Bank Permata",
      logoSrc: "/images/payments/permata.svg",
      actionText: "Pilih",
    },
    {
      id: "cimbva",
      label: "CIMB VNI / VA",
      sublabel: "CIMB Niaga Virtual Account",
      logoSrc: "/images/payments/cimb.svg",
      actionText: "Pilih",
    },
    {
      id: "danamonva",
      label: "Danamon VA",
      sublabel: "Bank Danamon Virtual Account",
      logoSrc: "/images/payments/danamon.svg",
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
    {
      id: "shopeepay",
      label: "ShopeePay",
      sublabel: "Dompet Digital ShopeePay",
      logoSrc: "/images/payments/shopeepay.svg",
      actionText: "Pilih",
    },
    {
      id: "dana",
      label: "DANA",
      sublabel: "Dompet Digital DANA",
      logoSrc: "/images/payments/dana.svg",
      actionText: "Pilih",
    },
    {
      id: "ovo",
      label: "OVO",
      sublabel: "Dompet Digital OVO",
      logoSrc: "/images/payments/ovo.svg",
      actionText: "Pilih",
    },
  ],
  retail: [
    {
      id: "indomaret",
      label: "Indomaret",
      sublabel: "Gerai Indomaret",
      logoSrc: "/images/payments/indomaret.svg",
      actionText: "Pilih",
    },
    {
      id: "alfamart",
      label: "Alfamart",
      sublabel: "Gerai Alfamart",
      logoSrc: "/images/payments/alfamart.svg",
      actionText: "Pilih",
    },
  ],
  paylater: [
    {
      id: "akulaku",
      label: "Akulaku",
      sublabel: "Kredit PayLater Akulaku",
      logoSrc: "/images/payments/akulaku.svg",
      actionText: "Pilih",
    },
    {
      id: "kredivo",
      label: "Kredivo",
      sublabel: "Kredit PayLater Kredivo",
      logoSrc: "/images/payments/kredivo.svg",
      actionText: "Pilih",
    },
  ],
  "direct-debit": [
    {
      id: "bca_klikpay",
      label: "BCA KlikPay",
      sublabel: "Direct Debit Kartu BCA",
      logoSrc: "/images/payments/klikpay.svg",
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

/** Durasi default kadaluwarsa pembayaran jika API tidak mengembalikan `expired_at` (24 jam). */
export const PAYMENT_EXPIRY_SECONDS = 24 * 60 * 60;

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
