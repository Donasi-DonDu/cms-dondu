import { useCallback, useState } from "react";

import { isUserAuthenticated } from "@/shared/lib/auth";

import DonationModal from "@/shared/components/donation/DonationModal";
import { DonasiUangModal } from "@/shared/components/donation/DonasiUang/DonasiUangModal";

/** Data minimum yang dibutuhkan alur donasi (judul campaign untuk modal Donasi Uang). */
export interface DonationTarget {
  id?: string;
  title: string;
}

/**
 * Satu alur donasi untuk semua tombol "Donasi Sekarang".
 *
 * 1. Belum login  → menyalakan `isLoginRequiredOpen`. Hook tidak merender
 *    modal login sendiri karena `LoginRequiredModal` milik `features/auth`
 *    dan `shared` dilarang mengimpor fitur — konsumen yang me-rendernya.
 * 2. Sudah login  → buka modal "Donasikan Sekarang" (Donasi Uang / Barang).
 * 3. Pilih uang    → buka modal Donasi Uang (step nominal & pembayaran).
 *    Pilih barang  → cukup tutup modal, alur donasi barang belum tersedia.
 *
 * Pakai:
 * ```tsx
 * const { start, modals, isLoginRequiredOpen, closeLoginRequired } = useDonationFlow();
 * ...
 * <LoginRequiredModal isOpen={isLoginRequiredOpen} onClose={closeLoginRequired} action="berdonasi" />
 * {modals}
 * ```
 * Lalu panggil `start(target)` dari tombol donasi.
 */
export function useDonationFlow() {
  const [target, setTarget] = useState<DonationTarget | null>(null);
  const [showChoice, setShowChoice] = useState(false);
  const [showMoney, setShowMoney] = useState(false);
  const [showLoginRequired, setShowLoginRequired] = useState(false);

  const start = useCallback((next: DonationTarget) => {
    if (!isUserAuthenticated()) {
      setShowLoginRequired(true);
      return;
    }

    setTarget(next);
    setShowChoice(true);
  }, []);

  const closeChoice = useCallback(() => setShowChoice(false), []);

  const handleSelect = useCallback((type: "uang" | "barang") => {
    setShowChoice(false);

    if (type === "uang") {
      setShowMoney(true);
    }
  }, []);

  const closeMoney = useCallback(() => setShowMoney(false), []);

  const closeLoginRequired = useCallback(() => setShowLoginRequired(false), []);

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

  return {
    start,
    modals,
    isLoginRequiredOpen: showLoginRequired,
    closeLoginRequired,
  };
}

export default useDonationFlow;
