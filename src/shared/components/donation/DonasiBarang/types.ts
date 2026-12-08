export interface DonasiBarangModalProps {
  open: boolean;
  onClose: () => void;
  onViewHistory?: () => void;
  campaignId?: string;
  campaignTitle?: string;
}

export type Step = 1 | 2 | 3 | 4;

export type CategoryId =
  | "pakaian"
  | "kebersihan"
  | "makanan"
  | "minuman"
  | "sekolah"
  | "bayi"
  | "kesehatan"
  | "elektronik"
  | "lainnya";

export type FieldKind = "text" | "number" | "select" | "textarea" | "date" | "photo";

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  placeholder?: string;
  options?: string[];
  hint?: string;
  defaultValue?: string;
}

export interface CategoryDef {
  id: CategoryId;
  /** Key unik pilihan di Tahap 1 (mis. `req-1` atau `cat-2`). */
  optionKey?: string;
  /** ID requirement dari `GET /campaigns/{id}` jika tersedia. */
  requirementId?: number | string;
  /** ID kategori barang dari `GET /master-data`. */
  itemCategoryId?: number;
  label: string;
  description: string;
  example: string;
  unit?: string;
  icon?: string;
  rules: string[];
}

export interface HandoverLocation {
  id: string;
  name: string;
  address: string;
  time: string;
  distance: string;
}

export interface DonationPhoto {
  name: string;
  url: string;
}

export interface StepTitle {
  title: string;
  desc: string;
}

export interface TimelineStep {
  title: string;
  desc: string;
}

export interface DonationSummary {
  barang: string;
  jumlah: string;
  lokasi: string;
}
