import { isSafeHttpUrl } from "@/shared/utils/url";
import { QrCodeSvg } from "./QrCodeSvg";

interface QrisCodeBoxProps {
  qrCode?: string;
  paymentUrl?: string;
}

export function QrisCodeBox({ qrCode, paymentUrl }: QrisCodeBoxProps) {
  const qrImage =
    qrCode && (isSafeHttpUrl(qrCode) || /^data:image\//i.test(qrCode))
      ? qrCode
      : undefined;
  const qrText = qrImage ? undefined : qrCode ?? paymentUrl;
  const safePaymentUrl = isSafeHttpUrl(paymentUrl) ? paymentUrl : undefined;

  return (
    <div className="flex flex-col items-center rounded-xl bg-[#eaf8f3] px-4 py-5">
      <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
        {qrImage ? (
          <img
            src={qrImage}
            alt="Kode QRIS pembayaran"
            className="h-48 w-48 shrink-0 object-contain"
          />
        ) : qrText ? (
          <QrCodeSvg text={qrText} className="h-48 w-48 shrink-0" />
        ) : (
          <div className="flex h-48 w-48 items-center justify-center">
            <p className="max-w-[180px] text-center text-[11px] font-medium text-gray-500">
              Tautan QRIS belum tersedia. Silakan periksa kembali transaksi Anda.
            </p>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-[11px] font-medium text-[#07875e]">
        Silakan selesaikan pembayaran pada kanal yang dipilih.
      </p>
      {safePaymentUrl ? (
        <a
          href={safePaymentUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 text-center text-[11px] font-semibold text-[#07875e] underline underline-offset-2"
        >
          Atau buka halaman pembayaran
        </a>
      ) : null}
    </div>
  );
}
