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

  if (variant === "down-left" || variant === "down-right") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={["text-brand-600", className].filter(Boolean).join(" ")}
      >
        <path
          transform={variant === "down-left" ? "translate(24 0) scale(-1 1)" : undefined}
          d="M4.7 3.1C5.9 7.3 8.6 9.8 13.4 9.8V6.8C13.4 5.6 14.8 5 15.8 5.8L21 11.2C22 12 22 13.4 21 14.2L15.8 19.6C14.8 20.4 13.4 19.8 13.4 18.6V15.8C7.4 15.8 3.6 11.4 3.3 4C3.25 3.1 4.25 2.6 4.7 3.1Z"
        />
      </svg>
    );
  }

  return null;
}
