import { useEffect, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { getFundraiserVerificationStatus } from "@/features/account/api/fundraiserApi";

/**
 * Penjaga route fitur penggalang: hanya melewati user dengan
 * `fundraiser_status === "approved"`. Selain itu diarahkan ke halaman
 * pengajuan penggalang dana. Saat memuat, tampilkan indikator singkat
 * agar tidak berkedip ke halaman lain.
 */
export function FundraiserGate({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;

    void getFundraiserVerificationStatus()
      .then((summary) => {
        if (!cancelled) setAllowed(summary.status === "approved");
      })
      .catch(() => {
        if (!cancelled) setAllowed(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (allowed === null) {
    return (
      <div
        className="flex min-h-[320px] items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <p className="text-[13px] text-muted">Memeriksa status penggalang...</p>
      </div>
    );
  }

  if (!allowed) {
    return (
      <Navigate to="/pengajuan-penggalang-dana" replace state={{ from: location.pathname }} />
    );
  }

  return <>{children}</>;
}
