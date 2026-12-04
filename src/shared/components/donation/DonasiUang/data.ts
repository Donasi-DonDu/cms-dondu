import type {
  CardFields,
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
    id: "credit-card",
    name: "Kartu Kredit",
    logos: [
      { alt: "VISA", src: "/images/payments/visa.svg" },
      { alt: "JCB", src: "/images/payments/jcb.svg" },
      { alt: "American Express", src: "/images/payments/ae.svg" },
    ],
  },
  {
    id: "ewallet",
    name: "E - Wallet",
    logos: [
      { alt: "GoPay", src: "/images/payments/gopay.svg" },
      { alt: "OVO", src: "/images/payments/ovo.svg" },
      { alt: "DANA", src: "/images/payments/dana.svg" },
    ],
  },
  {
    id: "qris",
    name: "Qris",
    logos: [{ alt: "QRIS", src: "/images/payments/qris.svg" }],
  },
];

export const PAYMENT_PROVIDERS: Record<
  Exclude<PaymentMethodId, "qris" | "credit-card">,
  ProviderOption[]
> = {
  "virtual-account": [
    {
      id: "BRI (BRIVA)",
      label: "BRIVA",
      sublabel: "BRI Virtual Account",
      logoSrc: "/images/payments/briva.svg",
      actionText: "Pilih",
    },
    {
      id: "Livin Mandiri",
      label: "Livin' by Mandiri",
      sublabel: "Bank Mandiri Virtual Account",
      logoSrc: "/images/payments/livin.svg",
      actionText: "Pilih",
    },
    {
      id: "BCA VA",
      label: "BCA Virtual Account",
      sublabel: "Bank Central Asia",
      logoSrc: "/images/payments/bca.svg",
      actionText: "Pilih",
    },
  ],
  ewallet: [
    {
      id: "GoPay",
      label: "GoPay",
      sublabel: "Dompet Digital GoPay",
      logoSrc: "/images/payments/gopay.svg",
      actionText: "Sambungkan",
    },
    {
      id: "OVO",
      label: "OVO",
      sublabel: "Dompet Digital OVO",
      logoSrc: "/images/payments/ovo.svg",
      actionText: "Sambungkan",
    },
    {
      id: "DANA",
      label: "DANA",
      sublabel: "Dompet Digital DANA",
      logoSrc: "/images/payments/dana.svg",
      actionText: "Sambungkan",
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

/** Data mock pembayaran — nantinya diganti respons dari payment gateway. */
export const VIRTUAL_ACCOUNT_CODE = "8808 1260 4591";
/** Durasi kadaluwarsa pembayaran dalam detik (23 jam 59 menit). */
export const PAYMENT_EXPIRY_SECONDS = 23 * 3600 + 59 * 60;
export const PAYMENT_DEADLINE = "23:59 WIB";

export const EMPTY_CARD_FIELDS: CardFields = {
  number: "",
  expiry: "",
  cvv: "",
  holder: "",
};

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
