import type { CategoryId } from "../types";

export function CategoryIcon({ id }: { id: CategoryId }) {
  const sharedProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "size-5",
    "aria-hidden": true,
  };

  if (id === "pakaian") {
    return (
      <svg {...sharedProps}>
        <path d="M8.5 3.5 5 5.5 3 9l3 1.5V21h12V10.5L21 9l-2-3.5-3.5-2a3.5 3.5 0 0 1-7 0Z" />
      </svg>
    );
  }

  if (id === "kebersihan") {
    return (
      <svg {...sharedProps}>
        <rect x="8" y="9" width="7" height="12" rx="1.5" />
        <path d="M10 9V6a2 2 0 0 1 2-2h1v3" />
        <path d="M15 5h3l2 2" />
        <path d="M8 13h7" />
      </svg>
    );
  }

  if (id === "makanan") {
    return (
      <svg {...sharedProps}>
        <path d="M4 11h16v1a8 8 0 0 1-16 0Z" />
        <path d="M2 20h20" />
        <path d="M9.5 8c0-1.5 1-2 1-3.5" />
        <path d="M13.5 8c0-1.5 1-2 1-3.5" />
      </svg>
    );
  }

  if (id === "sekolah") {
    return (
      <svg {...sharedProps}>
        <path d="M2 9 12 5l10 4-10 4Z" />
        <path d="M6 11.5V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5" />
      </svg>
    );
  }

  if (id === "bayi") {
    return (
      <svg {...sharedProps}>
        <rect x="8" y="8" width="8" height="13" rx="3" />
        <path d="M10 8V5.5A1.5 1.5 0 0 1 11.5 4h1A1.5 1.5 0 0 1 14 5.5V8" />
        <path d="M8 12h8" />
      </svg>
    );
  }

  if (id === "kesehatan") {
    return (
      <svg {...sharedProps}>
        <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10Z" />
        <path d="M12 10v5" />
        <path d="M9.5 12.5h5" />
      </svg>
    );
  }

  if (id === "elektronik") {
    return (
      <svg {...sharedProps}>
        <path d="M9 3v4" />
        <path d="M15 3v4" />
        <path d="M6 7h12v3a6 6 0 0 1-12 0Z" />
        <path d="M12 16v5" />
      </svg>
    );
  }

  return (
    <svg {...sharedProps}>
      <path d="M3 8.5 12 4l9 4.5V17L12 21.5 3 17Z" />
      <path d="M3 8.5 12 13l9-4.5" />
      <path d="M12 13v8.5" />
    </svg>
  );
}
