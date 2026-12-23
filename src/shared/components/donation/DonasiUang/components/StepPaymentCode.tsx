import { useEffect, useState } from "react";

import {
  DISCLAIMER,
  PAYMENT_EXPIRY_SECONDS,
  formatRupiah,
} from "../data";
import type { PaymentMethodId } from "../types";
import { isSafeHttpUrl } from "@/shared/utils/url";
import { PaymentLogo } from "./PaymentLogo";
import { QrisCodeBox } from "./QrisCodeBox";

interface StepPaymentCodeProps {
  payment: PaymentMethodId;
  summaryBankLabel: string;
  summaryLogoSrc?: string;
  nominal: number;
  serviceFee?: number;
  totalAmount?: number;
  transactionCode?: string;
  paymentCode?: string;
  paymentUrl?: string;
  qrCode?: string;
  expiresAt?: string;
  checkingStatus?: boolean;
  statusError?: string | null;
  onPaid: () => void;
}

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatCountdown(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function formatDueDate(date: Date) {
  const day = date.getDate();
  const month = MONTHS_ID[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}  ${hours}.${minutes} WIB`;
}

function formatDeadline(date: Date) {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes} WIB`;
}

export function StepPaymentCode({
  payment,
  summaryBankLabel,
  summaryLogoSrc,
  nominal,
  serviceFee = 0,
  totalAmount,
  transactionCode,
  paymentCode,
  paymentUrl,
  qrCode,
  expiresAt,
  checkingStatus = false,
  statusError = null,
  onPaid,
}: StepPaymentCodeProps) {
  const [dueDate] = useState(() => {
    if (expiresAt) {
      const parsed = Date.parse(expiresAt);
      if (!Number.isNaN(parsed)) return new Date(parsed);
    }
    return new Date(Date.now() + PAYMENT_EXPIRY_SECONDS * 1000);
  });

  const [secondsLeft, setSecondsLeft] = useState(() => {
    const diff = Math.floor((dueDate.getTime() - Date.now()) / 1000);
    return Math.max(0, diff);
  });

  const resolvedTotal = totalAmount ?? nominal + serviceFee;

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const isExpired = secondsLeft === 0;

  return (
    <div className="flex min-h-full flex-col justify-between pb-2">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-gray-700">Kadaluwarsa dalam</span>
          <span
            className={[
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-white",
              isExpired ? "bg-gray-500" : "bg-red-600",
            ].join(" ")}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-3.5"
            >
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2.5" strokeLinecap="round" />
              <path d="M9.5 3h5" strokeLinecap="round" />
            </svg>
            {isExpired ? "Kedaluwarsa" : formatCountdown(secondsLeft)}
          </span>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-gray-700">Jatuh tempo pada</span>
          <span className="font-semibold text-gray-900">
            {formatDueDate(dueDate)}
          </span>
        </div>

        <div className="mt-3.5">
          {payment === "qris" ? (
            <QrisCodeBox qrCode={qrCode} paymentUrl={paymentUrl} />
          ) : isSafeHttpUrl(paymentCode ?? "") ? (
            <div className="rounded-xl bg-[#eaf8f3] px-4 py-6 text-center">
              <img
                src={paymentCode}
                alt="QR Code Pembayaran"
                className="mx-auto w-48 h-48 object-contain"
              />
              <p className="mt-3 text-[11px] font-medium text-[#07875e]">
                Silakan scan QR di atas untuk membayar.
              </p>
              <a
                href={paymentCode}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-block text-[11px] font-semibold text-[#07875e] underline"
              >
                Buka Tautan Pembayaran
              </a>
            </div>
          ) : (
            <div className="rounded-xl bg-[#eaf8f3] px-4 py-6 text-center">
              <p className="text-xl font-bold tracking-wider text-gray-900 sm:text-2xl">
                {paymentCode || "-"}
              </p>
              <p className="mt-1.5 text-[11px] font-medium text-[#07875e]">
                Silakan selesaikan pembayaran pada kanal yang dipilih.
              </p>
              {isSafeHttpUrl(paymentUrl) && (
                <a
                  href={paymentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-[11px] font-semibold text-[#07875e] underline"
                >
                  Buka Tautan Pembayaran
                </a>
              )}
            </div>
          )}
        </div>

        <p className="mt-4 text-xs font-medium text-gray-700">Ringkasan</p>

        <div className="mt-2 rounded-xl border border-dashed border-gray-300 bg-white px-4 py-3 text-xs">
          {transactionCode && (
            <div className="mb-2 flex items-center justify-between text-gray-500">
              <span>Kode Transaksi</span>
              <span className="font-semibold text-gray-800">
                {transactionCode}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-gray-500">
            <span>Metode</span>
            <span className="flex items-center gap-2 font-semibold text-gray-800">
              {summaryLogoSrc ? (
                <PaymentLogo src={summaryLogoSrc} alt="" size="summary" />
              ) : null}
              {summaryBankLabel}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-gray-500">
            <span>Nominal</span>
            <span className="font-medium text-gray-800">
              {formatRupiah(nominal)}
            </span>
          </div>

          {serviceFee > 0 && (
            <div className="mt-2 flex items-center justify-between text-gray-500">
              <span>Biaya Layanan</span>
              <span className="font-medium text-gray-800">
                {formatRupiah(serviceFee)}
              </span>
            </div>
          )}

          {payment !== "qris" && (
            <div className="mt-2 flex items-center justify-between text-gray-500">
              <span>Kode Pembayaran</span>
              <span className="font-semibold text-gray-800">
                {isSafeHttpUrl(paymentCode ?? "") ? (
                  <a
                    href={paymentCode}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#07875e] underline"
                  >
                    Buka Tautan
                  </a>
                ) : (
                  paymentCode || "-"
                )}
              </span>
            </div>
          )}

          <div className="mt-2 flex items-center justify-between text-gray-500">
            <span>Batas Pembayaran</span>
            <span className="font-semibold text-gray-800">
              {formatDeadline(dueDate)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-gray-200 pt-2.5 text-sm font-bold text-gray-900">
            <span>Total</span>
            <span>{formatRupiah(resolvedTotal)}</span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        {statusError && (
          <p role="alert" className="mb-2.5 text-xs font-medium text-red-600">
            {statusError}
          </p>
        )}

        <button
          type="button"
          onClick={onPaid}
          disabled={isExpired || checkingStatus}
          className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#07875e] text-xs font-semibold text-white transition hover:bg-[#06734f] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:hover:bg-gray-300 sm:text-sm"
        >
          {checkingStatus ? "Memeriksa Status..." : "Saya Sudah Membayar"}
        </button>

        <p className="mt-2.5 text-center text-[10px] leading-relaxed text-gray-400">
          {DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
