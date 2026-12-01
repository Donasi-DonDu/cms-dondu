import { QR_PATTERN_PATH } from "../../qrPattern";

export function DonationQrCode({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d={QR_PATTERN_PATH} />
    </svg>
  );
}
