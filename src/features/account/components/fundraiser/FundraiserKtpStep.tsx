import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import { Icon } from "@/shared/components/ui/Icon";

export interface FundraiserKtpStepProps {
  captured: boolean;
  previewUrl: string | null;
  onCapture: (previewUrl: string | null, file: File | null) => void;
  onBack: () => void;
  onNext: () => void;
}

const SIMULATED_KTP_DATA_URL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" rx="20" fill="#e8f3ef" stroke="#06865D" stroke-width="4"/>
      <rect x="36" y="36" width="568" height="44" rx="8" fill="#06865D" opacity="0.14"/>
      <rect x="36" y="108" width="140" height="176" rx="12" fill="#06865D" opacity="0.18"/>
      <rect x="204" y="116" width="260" height="22" rx="6" fill="#06865D" opacity="0.28"/>
      <rect x="204" y="156" width="340" height="16" rx="6" fill="#06865D" opacity="0.18"/>
      <rect x="204" y="188" width="300" height="16" rx="6" fill="#06865D" opacity="0.18"/>
      <rect x="204" y="220" width="240" height="16" rx="6" fill="#06865D" opacity="0.18"/>
      <rect x="204" y="252" width="280" height="16" rx="6" fill="#06865D" opacity="0.18"/>
      <text x="320" y="346" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="#06865D">Simulasi Foto KTP</text>
    </svg>`,
  );

function CornerBrackets() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-[140px] w-[220px] sm:h-[170px] sm:w-[280px]"
    >
      <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-[4px] border-t-2 border-l-2 border-black/60" />
      <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-[4px] border-t-2 border-r-2 border-black/60" />
      <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-[4px] border-b-2 border-l-2 border-black/60" />
      <span className="absolute right-0 bottom-0 h-7 w-7 rounded-br-[4px] border-r-2 border-b-2 border-black/60" />
    </div>
  );
}

export function FundraiserKtpStep({
  captured,
  previewUrl,
  onCapture,
  onBack,
  onNext,
}: FundraiserKtpStepProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  const handleStartCamera = async () => {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        "Kamera tidak tersedia di perangkat ini. Anda dapat mengunggah foto KTP atau menggunakan simulasi.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError(
        "Akses kamera tidak diizinkan atau perangkat kamera tidak ditemukan. Gunakan unggah foto atau simulasi di bawah.",
      );
    }
  };

  const handleTakePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 400;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      canvas.toBlob(
        (blob) => {
          const file = blob
            ? new File([blob], "ktp-capture.jpg", { type: "image/jpeg" })
            : null;
          stopCamera();
          onCapture(dataUrl, file);
        },
        "image/jpeg",
        0.9,
      );
      return;
    }

    stopCamera();
    onCapture(SIMULATED_KTP_DATA_URL, null);
  };

  const handleSimulateCapture = () => {
    stopCamera();
    setCameraError(null);
    onCapture(SIMULATED_KTP_DATA_URL, null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    stopCamera();
    setCameraError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      onCapture(result, file);
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleRetake = () => {
    setCameraError(null);
    onCapture(null, null);
  };

  return (
    <div>
      <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">
        Verifikasi KTP
      </h1>
      <p className="mt-1 text-[13.5px] text-black/75 sm:text-[14px]">
        Gunakan kamera untuk mengambil gambar KTP secara langsung. KTP harus
        terlihat jelas dan seluruh bagian berada di dalam bingkai.
      </p>

      <div className="mt-5 rounded-[10px] bg-[#f2f2f2] px-5 py-3.5 text-[13px] leading-relaxed text-black/80 sm:text-[13.5px]">
        <p className="font-semibold text-black">
          Periksa sebelum mengambil gambar:
        </p>
        <p className="mt-0.5">
          Pastikan pencahayaan cukup, KTP tidak blur, tidak terpotong, tidak
          tertutup, dan tidak terdapat pantulan cahaya yang mengganggu.
        </p>
      </div>

      <div className="mt-5 overflow-hidden rounded-[12px] border border-black/30 bg-white">
        {captured ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 p-6 sm:min-h-[320px]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Pratinjau foto KTP"
                className="max-h-[220px] w-auto rounded-[10px] border border-black/15 object-contain shadow-sm"
              />
            ) : null}

            <div className="inline-flex items-center gap-2 rounded-full bg-[#edf9f6] px-4 py-1.5 text-[13.5px] font-medium text-[#06865D]">
              <Icon name="check-circle" size={18} />
              <span>Foto KTP berhasil diambil</span>
            </div>

            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] border border-black/20 px-5 text-[13.5px] font-medium text-black/80 transition-colors hover:bg-black/5"
            >
              Ambil Ulang
            </button>
          </div>
        ) : cameraActive ? (
          <div className="relative flex min-h-[260px] flex-col items-center justify-center bg-black sm:min-h-[320px]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-[260px] w-full object-cover sm:h-[320px]"
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-[160px] w-[260px] sm:h-[190px] sm:w-[310px]">
                <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-[4px] border-t-2 border-l-2 border-white" />
                <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-[4px] border-t-2 border-r-2 border-white" />
                <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-[4px] border-b-2 border-l-2 border-white" />
                <span className="absolute right-0 bottom-0 h-7 w-7 rounded-br-[4px] border-r-2 border-b-2 border-white" />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3 px-4">
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex h-[40px] cursor-pointer items-center justify-center rounded-[10px] bg-black/65 px-4 text-[13.5px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/80"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleTakePhoto}
                className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#06865D] px-6 text-[13.5px] font-semibold text-white shadow-md transition-colors hover:bg-brand-600"
              >
                <Icon name="camera" size={18} />
                <span>Ambil Foto</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-5 p-6 sm:min-h-[320px]">
            <button
              type="button"
              onClick={handleStartCamera}
              aria-label="Aktifkan kamera untuk mengambil foto KTP"
              className="group relative flex cursor-pointer items-center justify-center rounded-[12px] p-2 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.99] motion-reduce:transition-none"
            >
              <CornerBrackets />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-black/70 transition-colors group-hover:text-[#06865D]">
                <Icon name="camera" size={44} />
                <span className="text-[12.5px] font-medium">
                  Ketuk untuk aktifkan kamera
                </span>
              </span>
            </button>

            {cameraError ? (
              <p
                role="alert"
                className="max-w-md text-center text-[12.5px] text-amber-700"
              >
                {cameraError}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleStartCamera}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#06865D] px-4 text-[13px] font-medium text-white transition-colors hover:bg-brand-600"
              >
                <Icon name="camera" size={16} />
                <span>Aktifkan Kamera</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-black/20 bg-white px-4 text-[13px] font-medium text-black/80 transition-colors hover:bg-black/5"
              >
                Unggah Foto KTP
              </button>

              <button
                type="button"
                onClick={handleSimulateCapture}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-[#06865D]/35 bg-[#edf9f6] px-4 text-[13px] font-medium text-[#06865D] transition-colors hover:bg-[#ddf4ee]"
              >
                Simulasikan Ambil Foto KTP
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Unggah file foto KTP"
            />
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-[#bdbdbd] px-8 text-[14px] font-medium text-white transition-colors hover:bg-[#a6a6a6]"
        >
          Kembali
        </button>

        <button
          type="button"
          disabled={!captured}
          onClick={onNext}
          className={[
            "inline-flex h-[46px] items-center justify-center rounded-[10px] px-7 text-[14px] font-semibold transition-all duration-200 ease-out motion-reduce:transition-none",
            captured
              ? "cursor-pointer bg-[#06865D] text-white shadow-sm hover:bg-brand-600 active:scale-[0.98]"
              : "cursor-not-allowed bg-[#c7ccc9] text-white",
          ].join(" ")}
        >
          Lanjutkan Verifikasi
        </button>
      </div>
    </div>
  );
}
