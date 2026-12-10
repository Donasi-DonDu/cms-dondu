interface PaymentLogoProps {
  /** URL logo brand (mis. `/images/payments/qris.svg`). */
  src: string;
  /**
   * Teks alternatif gambar. Kosongkan (`""`) bila label metodenya sudah
   * ditulis di sebelahnya, supaya screen reader tidak mengulang.
   */
  alt: string;
  /**
   * `"row"` → tinggi logo untuk baris pilihan provider (`h-5`).
   * `"summary"` → tinggi logo ringkas (`h-3`) agar semua icon kategori sejajar & proporsional.
   */
  size?: "row" | "summary";
  /** Opsional: class tambahan untuk penyesuaian ukuran spesifik per kategori/logo. */
  className?: string;
}

/**
 * Menampilkan gambar logo/ikon pembayaran secara polos tanpa kotak pembungkus,
 * dengan tinggi seragam dan rasio terjaga (`object-contain`).
 */
export function PaymentLogo({
  src,
  alt,
  size = "row",
  className = "",
}: PaymentLogoProps) {
  const baseClassName =
    size === "row"
      ? "h-5 w-auto max-w-[68px] object-contain shrink-0"
      : "h-3 w-auto max-w-[52px] object-contain shrink-0";

  return (
    <img
      src={src}
      alt={alt}
      className={`${baseClassName} ${className}`.trim()}
    />
  );
}