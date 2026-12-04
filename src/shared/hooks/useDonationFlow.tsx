import { useCallback, useState } from "react";

import { isUserAuthenticated } from "@/shared/lib/auth";

import DonationModal from "@/shared/components/donation/DonationModal";
import { DonasiUangModal } from "@/shared/components/donation/DonasiUang/DonasiUangModal";
import { DonasiBarangModal } from "@/shared/components/donation/DonasiBarang/DonasiBarangModal";

/** Data minimum yang dibutuhkan alur donasi (judul campaign untuk modal Donasi Uang). */
export interface DonationTarget {
  id?: string;
  title: string;
}

export function useDonationFlow() {
  const [target, setTarget] = useState<DonationTarget | null>(null);
  const [showChoice, setShowChoice] = useState(false);
  const [showMoney, setShowMoney] = useState(false);
  const [showGoods, setShowGoods] = useState(false);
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
      return;
    }

    setShowGoods(true);
  }, []);

  const closeMoney = useCallback(() => setShowMoney(false), []);

  const closeGoods = useCallback(() => setShowGoods(false), []);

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
        campaignId={target?.id}
        campaignTitle={target?.title}
      />

      <DonasiBarangModal
        open={showGoods}
        onClose={closeGoods}
        campaignId={target?.id}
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
