import type { ChangeEvent } from "react";

import type { DonationPhoto, FieldDef } from "../types";
import { ChevronDownIcon } from "./ChevronDownIcon";

interface DonationFieldProps {
  field: FieldDef;
  value: string;
  photo: DonationPhoto | null;
  photoError: string;
  onChange: (key: string, value: string) => void;
  onPhotoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
}

/** Merender satu field formulir detail barang sesuai `kind`-nya. */
export function DonationField({
  field,
  value,
  photo,
  photoError,
  onChange,
  onPhotoChange,
  onRemovePhoto,
}: DonationFieldProps) {
  const labelClass = "block text-xs font-medium text-gray-800 sm:text-[13px]";

  if (field.kind === "photo") {
    return (
      <div className="sm:col-span-2">
        <label className={labelClass}>{field.label}</label>

        {photo ? (
          <div className="mt-2 flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2.5">
            <img
              src={photo.url}
              alt="Pratinjau foto barang"
              className="size-14 shrink-0 rounded-md object-cover"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-gray-800">
                {photo.name}
              </p>
              <p className="mt-0.5 text-[11px] text-gray-400">
                JPG atau PNG, maksimal 5 MB
              </p>
            </div>

            <button
              type="button"
              onClick={onRemovePhoto}
              aria-label="Hapus foto barang"
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="size-4"
              >
                <path d="M9 9l6 6M15 9l-6 6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ) : (
          <label className="mt-2 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-gray-300 bg-gray-50/60 px-3 py-3 transition hover:border-[#07875e] hover:bg-[#eaf8f3]/40">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[#07875e]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="size-5"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="8.5" cy="10" r="1.5" />
                <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
              </svg>
            </span>

            <span className="min-w-0">
              <span className="block text-xs font-medium text-gray-800">
                Unggah Foto Barang
              </span>
              <span className="mt-0.5 block text-[11px] text-gray-400">
                JPG atau PNG, maksimal 5 MB
              </span>
            </span>

            <input
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={onPhotoChange}
            />
          </label>
        )}

        {photoError && (
          <p className="mt-1.5 text-[11px] text-red-600">{photoError}</p>
        )}
      </div>
    );
  }

  if (field.kind === "textarea") {
    return (
      <div className="sm:col-span-2">
        <label htmlFor={`barang-${field.key}`} className={labelClass}>
          {field.label}
        </label>
        <textarea
          id={`barang-${field.key}`}
          rows={3}
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
          placeholder={field.placeholder}
          className="mt-2 w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none sm:text-[13px]"
        />
      </div>
    );
  }

  if (field.kind === "select") {
    return (
      <div>
        <label htmlFor={`barang-${field.key}`} className={labelClass}>
          {field.label}
        </label>
        <div className="relative mt-2">
          <select
            id={`barang-${field.key}`}
            value={value}
            onChange={(e) => onChange(field.key, e.target.value)}
            className="h-10 w-full appearance-none rounded-lg border border-gray-300 bg-white pl-3 pr-9 text-xs font-medium text-gray-800 focus:border-[#07875e] focus:outline-none sm:text-[13px]"
          >
            {(field.options ?? []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDownIcon />
        </div>
      </div>
    );
  }

  if (field.kind === "date") {
    return (
      <div>
        <label htmlFor={`barang-${field.key}`} className={labelClass}>
          {field.label}
        </label>
        <input
          id={`barang-${field.key}`}
          type="date"
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
          className="mt-2 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 focus:border-[#07875e] focus:outline-none sm:text-[13px]"
        />
        {field.hint && (
          <p className="mt-1.5 text-[11px] leading-relaxed text-gray-400">
            {field.hint}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={`barang-${field.key}`} className={labelClass}>
        {field.label}
      </label>
      <input
        id={`barang-${field.key}`}
        type={field.kind === "number" ? "number" : "text"}
        min={field.kind === "number" ? "1" : undefined}
        inputMode={field.kind === "number" ? "numeric" : undefined}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        placeholder={field.placeholder}
        className="mt-2 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#07875e] focus:outline-none sm:text-[13px]"
      />
    </div>
  );
}
