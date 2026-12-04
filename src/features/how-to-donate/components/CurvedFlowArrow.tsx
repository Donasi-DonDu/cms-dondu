interface CurvedFlowArrowProps {
  /** Arah panah melengkung: kanan, bawah-kanan, atau bawah-kiri. */
  variant?: "right" | "down-right" | "down-left";
  className?: string;
}

/**
 * Panah lengkung tebal hijau (#06865D) untuk alur langkah berdonasi,
 * mengikuti gaya akar-icons:arrow-forward-thick-fill pada desain Figma.
 */
export function CurvedFlowArrow({
  variant = "right",
  className = "",
}: CurvedFlowArrowProps) {
  if (variant === "right") {
    return (
      <svg
        viewBox="0 0 40 40"
        fill="currentColor"
        aria-hidden="true"
        className={["text-brand-500", className].filter(Boolean).join(" ")}
      >
        <path d="M23.8 11.4V6.2c0-.9 1.05-1.38 1.72-.78l11.2 9.95c.46.41.46 1.13 0 1.54l-11.2 9.95c-.67.6-1.72.12-1.72-.78v-5.2c-8.35 0-14.2 2.48-18.3 8.05-.36.49-1.15.2-.99-.4 1.98-7.45 7.42-15.13 19.29-17.13Z" />
      </svg>
    );
  }

  if (variant === "down-left") {
    return (
      <svg
        viewBox="0 0 64 64"
        fill="currentColor"
        aria-hidden="true"
        className={["text-brand-500", className].filter(Boolean).join(" ")}
      >
        <path d="M25.5 42.5v8.2c0 1.35-1.6 2.08-2.62 1.2L6.9 38.05a1.55 1.55 0 0 1 0-2.34l15.98-13.85c1.02-.88 2.62-.15 2.62 1.2v8.2c12.6 0 21.8-4.7 26.8-16.9.34-.83 1.55-.62 1.55.28 0 15.8-10.35 27.86-28.35 27.86Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      className={["text-brand-500", className].filter(Boolean).join(" ")}
    >
      <path d="M38.5 42.5v8.2c0 1.35 1.6 2.08 2.62 1.2l15.98-13.85a1.55 1.55 0 0 0 0-2.34L41.12 21.86c-1.02-.88-2.62-.15-2.62 1.2v8.2c-12.6 0-21.8-4.7-26.8-16.9-.34-.83-1.55-.62-1.55.28 0 15.8 10.35 27.86 28.35 27.86Z" />
    </svg>
  );
}
