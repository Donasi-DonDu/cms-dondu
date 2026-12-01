export interface DonationHistoryEntry {
  id: string;
  campaignTitle: string;
  type: "Donasi Uang" | "Donasi Barang";
  date: string;
  summary: string;
  status: "Berhasil";
}

export const DONATION_HISTORY_ITEMS: DonationHistoryEntry[] = [
  {
    id: "don-1",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Uang",
    date: "18 November 2026",
    summary: "Rp200.000",
    status: "Berhasil",
  },
  {
    id: "don-2",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Uang",
    date: "18 November 2026",
    summary: "Rp200.000",
    status: "Berhasil",
  },
  {
    id: "don-3",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Barang",
    date: "18 November 2026",
    summary: "Mie Instan 2 Kardus",
    status: "Berhasil",
  },
  {
    id: "don-4",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Barang",
    date: "18 November 2026",
    summary: "Mie Instan 2 Kardus",
    status: "Berhasil",
  },
  {
    id: "don-5",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Uang",
    date: "18 November 2026",
    summary: "Rp200.000",
    status: "Berhasil",
  },
  {
    id: "don-6",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Uang",
    date: "18 November 2026",
    summary: "Rp200.000",
    status: "Berhasil",
  },
  {
    id: "don-7",
    campaignTitle: "Karhutla Kalimantan",
    type: "Donasi Barang",
    date: "18 November 2026",
    summary: "Mie Instan 2 Kardus",
    status: "Berhasil",
  },
];
