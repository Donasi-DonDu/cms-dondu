interface PaymentLogoProps {
  src: string;
  alt: string;
  size?: "row" | "summary";
  className?: string;
}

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