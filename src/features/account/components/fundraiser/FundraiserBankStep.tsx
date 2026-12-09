import type { FormEvent } from "react";

import { FUNDRAISER_BANKS } from "@/features/account/api/fundraiserApi";
import type { FundraiserBankData } from "@/features/account/types/fundraiser";
import { Icon } from "@/shared/components/ui/Icon";

export interface FundraiserBankStepProps {
  data: FundraiserBankData;
  submitting: boolean;
  error: string | null;
  onChange: (next: FundraiserBankData) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function FundraiserBankStep({
  data,
  submitting,
  error,
  onChange,
  onBack,
  onSubmit,
}: FundraiserBankStepProps) {
  const isReady =
    data.agreedDeclaration &&
    Boolean(data.bankCode) &&
    Boolean(data.accountNumber.trim()) &&
    Boolean(data.accountHolderName.trim()) &&
    !submitting;

  const handleBankChange = (bankCode: string) => {
    const selected = FUNDRAISER_BANKS.find((bank) => bank.code === bankCode);
    onChange({
      ...data,
      bankCode,
      bankName: selected?.name ?? "",
    });
  };

  const handleAccountNumberChange = (raw: string) => {
    const numeric = raw.replace(/\D/g, "");
    onChange({
      ...data,
      accountNumber: numeric,
    });
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isReady) return;
    onSubmit();
  };

  return (
    <div>
      <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">
        Rekening Bank Utama
      </h1>
      <p className="mt-1 text-[13.5px] text-black/75 sm:text-[14px]">
        Tambahkan rekening utama yang akan digunakan untuk pengelolaan donasi
        pada akun Penggalang Donasi.
      </p>

      <div className="mt-5 rounded-[10px] bg-[#f2f2f2] px-5 py-3.5 text-[13px] leading-relaxed text-black/80 sm:text-[13.5px]">
        <span className="font-semibold text-black">Penting:</span> Rekening
        harus atas nama Anda sendiri dan nama pemilik rekening harus sesuai
        dengan identitas yang telah diverifikasi.
      </div>

      <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="fundraiser-bank-code"
              className="block text-[14px] font-medium text-black"
            >
              Bank
            </label>
            <div className="relative mt-2">
              <select
                id="fundraiser-bank-code"
                value={data.bankCode}
                onChange={(event) => handleBankChange(event.target.value)}
                disabled={submitting}
                className={[
                  "h-[48px] w-full appearance-none rounded-[10px] border border-black/25 bg-white pr-10 pl-4 text-[14px] transition-colors focus:border-[#06865D] focus:outline-none disabled:cursor-not-allowed disabled:bg-black/5",
                  data.bankCode ? "text-black" : "text-black/40",
                ].join(" ")}
              >
                <option value="">Pilih Bank</option>
                {FUNDRAISER_BANKS.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
              <Icon
                name="chevron-down"
                size={18}
                className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-black/55"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="fundraiser-account-number"
              className="block text-[14px] font-medium text-black"
            >
              Nomor Rekening
            </label>
            <input
              id="fundraiser-account-number"
              type="text"
              inputMode="numeric"
              value={data.accountNumber}
              onChange={(event) => handleAccountNumberChange(event.target.value)}
              disabled={submitting}
              placeholder="0000000000000000"
              className="mt-2 h-[48px] w-full rounded-[10px] border border-black/25 bg-white px-4 text-[14px] text-black placeholder:text-black/40 transition-colors focus:border-[#06865D] focus:outline-none disabled:cursor-not-allowed disabled:bg-black/5"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="fundraiser-account-holder"
            className="block text-[14px] font-medium text-black"
          >
            Nama Pemilik Rekening
          </label>
          <input
            id="fundraiser-account-holder"
            type="text"
            value={data.accountHolderName}
            onChange={(event) =>
              onChange({
                ...data,
                accountHolderName: event.target.value,
              })
            }
            disabled={submitting}
            placeholder="Sesuai dengan nama pemilik rekening"
            className="mt-2 h-[48px] w-full rounded-[10px] border border-black/25 bg-white px-4 text-[14px] text-black placeholder:text-black/40 transition-colors focus:border-[#06865D] focus:outline-none disabled:cursor-not-allowed disabled:bg-black/5"
          />
        </div>

        <div
          className={[
            "rounded-[10px] border px-5 py-4 transition-all duration-250 ease-out motion-reduce:transition-none",
            data.agreedDeclaration
              ? "border-brand-500/55 bg-[#edf9f6]/40 shadow-[0_10px_24px_-18px_rgba(6,134,93,0.45)]"
              : "border-black/35 bg-white hover:border-brand-500/60",
          ].join(" ")}
        >
          <label className="flex cursor-pointer items-start gap-3.5 text-[13px] leading-relaxed text-black/85 sm:text-[14px]">
            <input
              type="checkbox"
              checked={data.agreedDeclaration}
              disabled={submitting}
              onChange={(event) =>
                onChange({
                  ...data,
                  agreedDeclaration: event.target.checked,
                })
              }
              className={[
                "mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-[#06865d] transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 motion-reduce:transition-none",
                data.agreedDeclaration ? "scale-105" : "scale-100",
              ].join(" ")}
            />
            <span>
              Saya telah membaca, memahami, dan menyetujui Syarat &amp; Ketentuan
              Menjadi Penggalang Donasi serta menyatakan bahwa seluruh data yang
              saya berikan adalah benar dan dapat dipertanggungjawabkan.
            </span>
          </label>
        </div>

        {error ? (
          <p role="alert" className="text-[13px] text-red-600">
            {error}
          </p>
        ) : null}

        <div className="pt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            disabled={submitting}
            onClick={onBack}
            className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-[#e5e7eb] px-8 text-[14px] font-medium text-black/80 transition-colors hover:bg-[#d8dce0] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            Kembali
          </button>

          <button
            type="submit"
            disabled={!isReady}
            className={[
              "inline-flex h-[46px] items-center justify-center rounded-[10px] px-7 text-[14px] font-semibold transition-all duration-250 ease-out motion-reduce:transition-none",
              isReady
                ? "cursor-pointer bg-[#06865D] text-white shadow-sm hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-md active:scale-[0.98]"
                : "cursor-not-allowed bg-[#c7ccc9] text-white",
            ].join(" ")}
          >
            {submitting ? "Memproses..." : "Lanjutkan Verifikasi"}
          </button>
        </div>
      </form>
    </div>
  );
}
