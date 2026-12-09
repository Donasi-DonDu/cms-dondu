import { QrCodeSvg } from "./QrCodeSvg";

interface QrisCodeBoxProps {
  /** Gambar QRIS (URL) atau payload EMVCo dari backend. */
  qrCode?: string;
  /** Tautan halaman pembayaran; di-encode jadi QR bila QR image/payload tidak tersedia. */
  paymentUrl?: string;
}

function isImageSource(value: string) {
  return /^(https?:\/\/|data:image\/)/i.test(value);
}

/**
 * Kotak kode QRIS: menampilkan QR asli yang bisa dipindai.
 * Prioritas: gambar QRIS dari backend > payload string dari backend >
 * QR yang di-generate lokal dari `paymentUrl` (halaman invoice).
 */
export function QrisCodeBox({ qrCode, paymentUrl }: QrisCodeBoxProps) {
  const qrImage = qrCode && isImageSource(qrCode) ? qrCode : undefined;
  const qrText = qrImage ? undefined : qrCode ?? paymentUrl;

  return (
    <div className="flex flex-col items-center rounded-xl bg-[#eaf8f3] px-4 py-5">
      <div className="grid size-44 place-items-center rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
        {qrImage ? (
          <img
            src={qrImage}
            alt="Kode QRIS pembayaran"
            className="size-40 object-contain"
          />
        ) : qrText ? (
          <QrCodeSvg text={qrText} className="size-40" />
        ) : (
          <p className="max-w-[180px] text-center text-[11px] font-medium text-gray-500">
            Tautan QRIS belum tersedia. Silakan periksa kembali transaksi Anda.
          </p>
        )}
      </div>
      <p className="mt-3 text-center text-[11px] font-medium text-[#07875e]">
        Silakan selesaikan pembayaran pada kanal yang dipilih.
      </p>
      {paymentUrl ? (
        <a
          href={paymentUrl}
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
