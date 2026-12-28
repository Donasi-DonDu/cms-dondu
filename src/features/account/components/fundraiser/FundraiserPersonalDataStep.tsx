import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";

import type { FundraiserPersonalData } from "@/features/account/types/fundraiser";
import { Icon } from "@/shared/components/ui/Icon";

export interface FundraiserPersonalDataStepProps {
  data: FundraiserPersonalData;
  onChange: (next: FundraiserPersonalData) => void;
  onBack: () => void;
  onNext: () => void;
  /** Error per-field dari server (mis. NIK tidak cocok dengan hasil verifikasi KTP). */
  fieldErrors?: Record<string, string>;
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

const GENDER_OPTIONS = ["Perempuan", "Laki-laki"] as const;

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

interface GenderDropdownProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  hasError: boolean;
  errorId?: string;
}

function GenderDropdown({
  id,
  value,
  onChange,
  hasError,
  errorId,
}: GenderDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, GENDER_OPTIONS.indexOf(value as (typeof GENDER_OPTIONS)[number])),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const openMenu = () => {
    const currentIdx = GENDER_OPTIONS.indexOf(
      value as (typeof GENDER_OPTIONS)[number],
    );
    setActiveIndex(currentIdx >= 0 ? currentIdx : 0);
    setIsOpen(true);
  };

  const handleSelect = (option: string) => {
    onChange(option);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (!isOpen) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % GENDER_OPTIONS.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex(
          (prev) => (prev - 1 + GENDER_OPTIONS.length) % GENDER_OPTIONS.length,
        );
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(GENDER_OPTIONS.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (GENDER_OPTIONS[activeIndex] !== undefined) {
          handleSelect(GENDER_OPTIONS[activeIndex]);
        }
        break;
      case "Tab":
        setIsOpen(false);
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative mt-2">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={[
          "flex h-[48px] w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-white px-4 text-[14px] transition-all duration-200 focus:outline-none",
          isOpen
            ? "border-[#06865D] ring-2 ring-brand-100"
            : hasError
              ? "border-red-500 focus:border-red-600"
              : "border-black/25 hover:border-brand-400 focus:border-[#06865D]",
          value ? "text-black" : "text-black/40",
        ].join(" ")}
      >
        <span className="min-w-0 flex-1 truncate text-left">
          {value || "Pilih Jenis Kelamin"}
        </span>

        <Icon
          name="chevron-down"
          size={18}
          className={[
            "shrink-0 transition-transform duration-200",
            isOpen ? "rotate-180 text-brand-600" : "text-black/55",
          ].join(" ")}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Jenis Kelamin"
          className="catalog-dropdown-menu absolute top-[calc(100%+8px)] left-0 z-30 w-full overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-[0_14px_34px_-12px_rgba(6,58,43,0.24)]"
        >
          {GENDER_OPTIONS.map((option, index) => {
            const isSelected = option === value;
            const isHighlighted = index === activeIndex;

            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => handleSelect(option)}
                className={[
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-[13.5px] whitespace-nowrap transition-colors duration-150",
                  isSelected
                    ? "bg-brand-50 font-medium text-brand-700"
                    : isHighlighted
                      ? "bg-brand-50/50 text-brand-600"
                      : "text-ink/80 hover:bg-brand-50/50 hover:text-brand-600",
                ].join(" ")}
              >
                <span className="truncate">{option}</span>
                {isSelected && (
                  <Icon
                    name="check"
                    size={14}
                    className="shrink-0 text-brand-600"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FundraiserPersonalDataStep({
  data,
  onChange,
  onBack,
  onNext,
  fieldErrors,
}: FundraiserPersonalDataStepProps) {
  const [errors, setErrors] = useState<PersonalDataErrors>({});

  // Error server (field) menang atas error validasi lokal.
  const getError = (field: PersonalDataField): string | undefined =>
    fieldErrors?.[field] || errors[field];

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
              aria-invalid={Boolean(getError("fullName"))}
              aria-describedby={
                getError("fullName") ? "fundraiser-full-name-error" : undefined
              }
              className={getInputClass(Boolean(getError("fullName")))}
            />
            {getError("fullName") ? (
              <p
                id="fundraiser-full-name-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {getError("fullName")}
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
              aria-invalid={Boolean(getError("nik"))}
              aria-describedby={
                getError("nik") ? "fundraiser-nik-error" : undefined
              }
              className={getInputClass(Boolean(getError("nik")))}
            />
            {getError("nik") ? (
              <p
                id="fundraiser-nik-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {getError("nik")}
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
              aria-invalid={Boolean(getError("birthPlaceDate"))}
              aria-describedby={
                getError("birthPlaceDate")
                  ? "fundraiser-birth-place-date-error"
                  : undefined
              }
              className={getInputClass(Boolean(getError("birthPlaceDate")))}
            />
            {getError("birthPlaceDate") ? (
              <p
                id="fundraiser-birth-place-date-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {getError("birthPlaceDate")}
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
              aria-invalid={Boolean(getError("phone"))}
              aria-describedby={
                getError("phone") ? "fundraiser-phone-error" : undefined
              }
              className={getInputClass(Boolean(getError("phone")))}
            />
            {getError("phone") ? (
              <p
                id="fundraiser-phone-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {getError("phone")}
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
              aria-invalid={Boolean(getError("address"))}
              aria-describedby={
                getError("address") ? "fundraiser-address-error" : undefined
              }
              className={getInputClass(Boolean(getError("address")))}
            />
            {getError("address") ? (
              <p
                id="fundraiser-address-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {getError("address")}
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
            <GenderDropdown
              id="fundraiser-gender"
              value={data.gender}
              onChange={(nextGender) => handleFieldChange("gender", nextGender)}
              hasError={Boolean(getError("gender"))}
              errorId="fundraiser-gender-error"
            />
            {getError("gender") ? (
              <p
                id="fundraiser-gender-error"
                role="alert"
                className="mt-1.5 text-[12.5px] text-red-600"
              >
                {getError("gender")}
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