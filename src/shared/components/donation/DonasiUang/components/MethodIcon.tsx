import type { PaymentMethodId } from "../types";

export function MethodIcon({ type }: { type: PaymentMethodId }) {
  if (type === "virtual-account") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18" />
        <path d="M7 15h4" />
      </svg>
    );
  }

  if (type === "ewallet") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        <rect x="13" y="10" width="8" height="5" rx="1.5" />
      </svg>
    );
  }

  if (type === "retail") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <path d="M4 10v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9" />
        <path d="M3 6.5 4.5 4h15L21 6.5" />
        <path d="M3 6.5h18" />
        <path d="M9 14h6" />
      </svg>
    );
  }

  if (type === "paylater") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5" strokeLinecap="round" />
        <path d="M9 3h6" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === "direct-debit") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        className="size-5 text-gray-700"
      >
        <path d="M4 9 12 4l8 5" />
        <path d="M5 9v8" />
        <path d="M9.5 9v8" />
        <path d="M14.5 9v8" />
        <path d="M19 9v8" />
        <path d="M4 20h16" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className="size-5 text-gray-700"
    >
      <path d="M4 7V5a1 1 0 0 1 1-1h2" />
      <path d="M17 4h2a1 1 0 0 1 1 1v2" />
      <path d="M20 17v2a1 1 0 0 1-1 1h-2" />
      <path d="M7 20H5a1 1 0 0 1-1-1v-2" />
      <path d="M8 12h8" />
      <path d="M12 8v8" />
    </svg>
  );
}
