import { useCallback, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { isUserAuthenticated } from "@/shared/lib/auth";

import DonationModal from "@/features/catalog/components/DonationModal";
import { DonasiUangModal } from "@/features/catalog/components/detail/DonasiUangModal";

/** Data minimum yang dibutuhkan alur donasi (judul campaign untuk modal Donasi Uang). */
export interface DonationTarget {
  id?: string;
  title: string;
}

/**
 * Satu alur donasi untuk semua tombol "Donasi Sekarang":
 *
 * 1. Belum login  → redirect ke /login dengan `state.from` (LoginPage
 *    mengembalikan pengguna ke halaman asal setelah masuk).
 * 2. Sudah login  → buka modal "Donasikan Sekarang" (Donasi Uang / Barang).
 * 3. Pilih uang    → buka modal Donasi Uang (step nominal & pembayaran).
 *    Pilih barang  → cukup tutup modal, alur donasi barang belum tersedia.
 *
 * Pakai: `const donation = useDonationFlow();` lalu render `{donation.modals}`
 * di akhir halaman dan panggil `donation.start(target)` dari tombol donasi.
 */
export function useDonationFlow() {
  const navigate = useNavigate();
  const location = useLocation();

  const [target, setTarget] = useState<DonationTarget | null>(null);
  const [showChoice, setShowChoice] = useState(false);
  const [showMoney, setShowMoney] = useState(false);

  const start = useCallback(
    (next: DonationTarget) => {
      if (!isUserAuthenticated()) {
        navigate("/login", {
          state: { from: `${location.pathname}${location.search}` },
        });
        return;
      }

      setTarget(next);
      setShowChoice(true);
    },
    [navigate, location.pathname, location.search],
  );

  const closeChoice = useCallback(() => setShowChoice(false), []);

  const handleSelect = useCallback((type: "uang" | "barang") => {
    setShowChoice(false);

    if (type === "uang") {
      setShowMoney(true);
    }
  }, []);

  const closeMoney = useCallback(() => setShowMoney(false), []);

  const modals = (
    <>
      <DonationModal
        open={showChoice}
        onClose={closeChoice}
        onSelect={handleSelect}
      />

      <DonasiUangModal
        open={showMoney}
        onClose={closeMoney}
        campaignTitle={target?.title}
      />
    </>
  );

  return { start, modals };
}

export default useDonationFlow;
