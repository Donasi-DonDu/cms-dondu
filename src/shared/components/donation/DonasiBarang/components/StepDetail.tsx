import type { ChangeEvent } from "react";

import { DISCLAIMER } from "../data";
import type { CategoryDef, DonationPhoto, FieldDef } from "../types";
import { DonationField } from "./DonationField";

interface StepDetailProps {
  selectedCategory?: CategoryDef;
  fields: FieldDef[];
  values: Record<string, string>;
  error: string;
  photo: DonationPhoto | null;
  photoError: string;
  onFieldChange: (key: string, value: string) => void;
  onPhotoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onContinue: () => void;
}

export function StepDetail({
  selectedCategory,
  fields,
  values,
  error,
  photo,
  photoError,
  onFieldChange,
  onPhotoChange,
  onRemovePhoto,
  onContinue,
}: StepDetailProps) {
  return (
    <div className="flex min-h-full flex-col justify-between pb-2">
      <div>
        <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-gray-500">Kategori Barang</span>
            <span className="text-right font-semibold text-gray-800">
              {selectedCategory?.label ?? "-"}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2">
            <span className="text-gray-500">Status Formulir</span>
            <span className="text-right font-semibold text-gray-800">
              Data wajib diisi sebelum pengajuan
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
          {fields.map((field) => (
            <DonationField
              key={field.key}
              field={field}
              value={values[field.key] ?? ""}
              photo={photo}
              photoError={photoError}
              onChange={onFieldChange}
              onPhotoChange={onPhotoChange}
              onRemovePhoto={onRemovePhoto}
            />
          ))}
        </div>

        {error && <p className="mt-3 text-[11px] text-red-600">{error}</p>}
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={onContinue}
          className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] sm:text-sm"
        >
          Ajukan Donasi
        </button>

        <p className="mt-2.5 text-center text-[10px] leading-relaxed text-gray-400">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
