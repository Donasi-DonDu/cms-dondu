import { useState, type FormEvent } from "react";

import type { FundraiserPersonalData } from "@/features/account/types/fundraiser";
import { Icon } from "@/shared/components/ui/Icon";

export interface FundraiserPersonalDataStepProps {
  data: FundraiserPersonalData;
  onChange: (next: FundraiserPersonalData) => void;
  onBack: () => void;
  onNext: () => void;
}

type PersonalDataField = keyof FundraiserPersonalData;
type PersonalDataErrors = Partial<Record<PersonalDataField, string>>;

const FIELD_LABELS: Record<PersonalDataField, string> = {
  fullName: "Nama Lengkap",
  nik: "NIK",
  birthPlaceDate: "Tempat, Tanggal Lahir",
  phone: "Nomor Telepon",
  address: "Alamat Rumah Sesuai KTP",
  gender: "Jenis Kelamin",
};

const INPUT_BASE_CLASS =
  "mt-2 h-[48px] w-full rounded-[10px] border bg-white px-4 text-[14px] text-black placeholder:text-black/40 transition-colors focus:outline-none";

function getInputClass(hasError: boolean): string {
  return [
    INPUT_BASE_CLASS,
    hasError
      ? "border-red-500 focus:border-red-600"
      : "border-black/25 focus:border-[#06865D]",
  ].join(" ");
}

export function FundraiserPersonalDataStep({
  data,
  onChange,
  onBack,
  onNext,
}: FundraiserPersonalDataStepProps) {
  const [errors, setErrors] = useState<PersonalDataErrors>({});

  const handleFieldChange = (field: PersonalDataField, value: string) => {
    const nextValue = field === "nik" ? value.replace(/\D/g, "").slice(0, 16) : value;
    onChange({
      ...data,
      [field]: nextValue,
    });

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: PersonalDataErrors = {};
    (Object.keys(FIELD_LABELS) as PersonalDataField[]).forEach((field) => {
      if (!data[field].trim()) {
        nextErrors[field] = `${FIELD_LABELS[field]} wajib diisi.`;
      }
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onNext();
  };

  return (
    <div>
      <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">
        Data Diri
      </h1>
      <p className="mt-1 text-[13.5px] text-black/75 sm:text-[14px]">
        Periksa data hasil verifikasi dan lengkapi informasi yang diperlukan
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="fundraiser-full-name"
              className="block text-[14px] font-medium text-black"
            >
              Nama Lengkap
            </label>
            <input
              id="fundraiser-full-name"
              type="text"
              value={data.fullName}
              onChange={(event) =>
                handleFieldChange("fullName", event.target.value)
              }
              placeholder="Ani Rahmawati"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={
                errors.fullName ? "fundraiser-full-name-error" : undefined
              }
              className={getInputClass(Boolean(errors.fullName))}
            />
            {errors.fullName ? (
              <p
                id="fundraiser-full-name-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {errors.fullName}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="fundraiser-nik"
              className="block text-[14px] font-medium text-black"
            >
              NIK
            </label>
            <input
              id="fundraiser-nik"
              type="text"
              inputMode="numeric"
              maxLength={16}
              value={data.nik}
              onChange={(event) => handleFieldChange("nik", event.target.value)}
              placeholder="3500000000000000"
              aria-invalid={Boolean(errors.nik)}
              aria-describedby={errors.nik ? "fundraiser-nik-error" : undefined}
              className={getInputClass(Boolean(errors.nik))}
            />
            {errors.nik ? (
              <p
                id="fundraiser-nik-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {errors.nik}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="fundraiser-birth-place-date"
              className="block text-[14px] font-medium text-black"
            >
              Tempat, Tanggal Lahir
            </label>
            <input
              id="fundraiser-birth-place-date"
              type="text"
              value={data.birthPlaceDate}
              onChange={(event) =>
                handleFieldChange("birthPlaceDate", event.target.value)
              }
              placeholder="Jakarta, 1 Januari 2000"
              aria-invalid={Boolean(errors.birthPlaceDate)}
              aria-describedby={
                errors.birthPlaceDate
                  ? "fundraiser-birth-place-date-error"
                  : undefined
              }
              className={getInputClass(Boolean(errors.birthPlaceDate))}
            />
            {errors.birthPlaceDate ? (
              <p
                id="fundraiser-birth-place-date-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {errors.birthPlaceDate}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="fundraiser-phone"
              className="block text-[14px] font-medium text-black"
            >
              Nomor Telepon
            </label>
            <input
              id="fundraiser-phone"
              type="tel"
              inputMode="tel"
              value={data.phone}
              onChange={(event) =>
                handleFieldChange("phone", event.target.value)
              }
              placeholder="0844-7777-7777"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? "fundraiser-phone-error" : undefined
              }
              className={getInputClass(Boolean(errors.phone))}
            />
            {errors.phone ? (
              <p
                id="fundraiser-phone-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {errors.phone}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="fundraiser-address"
              className="block text-[14px] font-medium text-black"
            >
              Alamat Rumah Sesuai KTP
            </label>
            <input
              id="fundraiser-address"
              type="text"
              value={data.address}
              onChange={(event) =>
                handleFieldChange("address", event.target.value)
              }
              placeholder="Jl. Ahmad Yani no 01"
              autoComplete="street-address"
              aria-invalid={Boolean(errors.address)}
              aria-describedby={
                errors.address ? "fundraiser-address-error" : undefined
              }
              className={getInputClass(Boolean(errors.address))}
            />
            {errors.address ? (
              <p
                id="fundraiser-address-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {errors.address}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="fundraiser-gender"
              className="block text-[14px] font-medium text-black"
            >
              Jenis Kelamin
            </label>
            <div className="relative mt-2">
              <select
                id="fundraiser-gender"
                value={data.gender}
                onChange={(event) =>
                  handleFieldChange("gender", event.target.value)
                }
                aria-invalid={Boolean(errors.gender)}
                aria-describedby={
                  errors.gender ? "fundraiser-gender-error" : undefined
                }
                className={[
                  "h-[48px] w-full appearance-none rounded-[10px] border bg-white pr-10 pl-4 text-[14px] transition-colors focus:outline-none",
                  data.gender ? "text-black" : "text-black/40",
                  errors.gender
                    ? "border-red-500 focus:border-red-600"
                    : "border-black/25 focus:border-[#06865D]",
                ].join(" ")}
              >
                <option value="">Pilih Jenis Kelamin</option>
                <option value="Perempuan">Perempuan</option>
                <option value="Laki-laki">Laki-laki</option>
              </select>
              <Icon
                name="chevron-down"
                size={18}
                className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-black/55"
              />
            </div>
            {errors.gender ? (
              <p
                id="fundraiser-gender-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {errors.gender}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-[#e5e7eb] px-8 text-[14px] font-medium text-black/80 transition-colors hover:bg-[#d8dce0] active:scale-[0.98] motion-reduce:transition-none"
          >
            Kembali
          </button>

          <button
            type="submit"
            className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-[#06865D] px-7 text-[14px] font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none"
          >
            Lanjutkan Verifikasi
          </button>
        </div>
      </form>
    </div>
  );
}
