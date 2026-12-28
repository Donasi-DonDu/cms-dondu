import { useCallback, useEffect, useRef, useState } from "react";

import { Icon } from "@/shared/components/ui/Icon";

export interface FundraiserFaceStepProps {
  captured: boolean;
  previewUrl: string | null;
  submitting?: boolean;
  error?: string | null;
  onCapture: (previewUrl: string | null) => void;
  onBack: () => void;
  onNext: () => void;
}

const SIMULATED_FACE_DATA_URL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
      <rect width="420" height="420" rx="24" fill="#edf9f6" stroke="#06865D" stroke-width="4"/>
      <circle cx="210" cy="170" r="64" fill="#06865D" opacity="0.2"/>
      <path d="M110 340c16-58 56-90 100-90s84 32 100 90" fill="#06865D" opacity="0.2"/>
      <text x="210" y="384" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#06865D">Simulasi Verifikasi Wajah</text>
    </svg>`,
  );

function FaceCornerBrackets() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-[150px] w-[150px] sm:h-[180px] sm:w-[180px]"
    >
      <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-[4px] border-t-2 border-l-2 border-black/60" />
      <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-[4px] border-t-2 border-r-2 border-black/60" />
      <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-[4px] border-b-2 border-l-2 border-black/60" />
      <span className="absolute right-0 bottom-0 h-7 w-7 rounded-br-[4px] border-r-2 border-b-2 border-black/60" />
    </div>
  );
}

export function FundraiserFaceStep({
  captured,
  previewUrl,
  submitting = false,
  error = null,
  onCapture,
  onBack,
  onNext,
}: FundraiserFaceStepProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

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

  const handleStartFaceVerification = async () => {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(
        "Kamera depan tidak tersedia di perangkat ini. Anda dapat menggunakan simulasi verifikasi wajah.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError(
        "Akses kamera tidak diizinkan atau perangkat kamera tidak ditemukan. Gunakan simulasi verifikasi wajah di bawah.",
      );
    }
  };

  const handleCaptureFace = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 480;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
      stopCamera();
      onCapture(dataUrl);
      return;
    }

    stopCamera();
    onCapture(SIMULATED_FACE_DATA_URL);
  };

  const handleSimulateFace = () => {
    stopCamera();
    setCameraError(null);
    onCapture(SIMULATED_FACE_DATA_URL);
  };

  const handleRetake = () => {
    setCameraError(null);
    onCapture(null);
  };

  return (
    <div>
      <h1 className="text-[18px] font-semibold text-black sm:text-[20px]">
        Verifikasi Wajah
      </h1>
      <p className="mt-1 text-[13.5px] text-black/75 sm:text-[14px]">
        Pastikan wajah terlihat jelas di dalam bingkai. Dondu akan melakukan
        pemeriksaan liveness sebelum mencocokkan wajah dengan foto pada KTP.
      </p>

      <div className="mt-5 rounded-[10px] bg-[#f2f2f2] px-5 py-3.5 text-[13px] leading-relaxed text-black/80 sm:text-[13.5px]">
        <p className="font-semibold text-black">Ketentuan:</p>
        <p className="mt-0.5">
          Gunakan wajah asli secara langsung. Pastikan pencahayaan cukup, wajah
          tidak blur, tidak tertutup masker, dan hindari kacamata hitam.
        </p>
      </div>

      <div className="mt-5 overflow-hidden rounded-[12px] border border-black/30 bg-white">
        {captured ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-4 p-6 sm:min-h-[320px]">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Pratinjau verifikasi wajah"
                className="h-[180px] w-[180px] rounded-[12px] border border-black/15 object-cover shadow-sm sm:h-[200px] sm:w-[200px]"
              />
            ) : null}

            <div className="inline-flex items-center gap-2 rounded-full bg-[#edf9f6] px-4 py-1.5 text-[13.5px] font-medium text-[#06865D]">
              <Icon name="check-circle" size={18} />
              <span>Verifikasi wajah berhasil</span>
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
              className="h-[260px] w-full -scale-x-100 object-cover sm:h-[320px]"
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-[180px] w-[180px] sm:h-[210px] sm:w-[210px]">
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
                onClick={handleCaptureFace}
                className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#06865D] px-6 text-[13.5px] font-semibold text-white shadow-md transition-colors hover:bg-brand-600"
              >
                <Icon name="smile" size={18} />
                <span>Ambil Foto Wajah</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-5 p-6 sm:min-h-[320px]">
            <button
              type="button"
              onClick={handleStartFaceVerification}
              aria-label="Mulai verifikasi wajah dengan kamera"
              className="group relative flex cursor-pointer items-center justify-center rounded-[12px] p-2 transition-transform duration-200 hover:scale-[1.02] active:scale-[0.99] motion-reduce:transition-none"
            >
              <FaceCornerBrackets />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-black/70 transition-colors group-hover:text-[#06865D]">
                <Icon name="smile" size={44} />
                <span className="text-[12.5px] font-medium">
                  Ketuk untuk verifikasi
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
                onClick={handleStartFaceVerification}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#06865D] px-4 text-[13px] font-medium text-white transition-colors hover:bg-brand-600"
              >
                <Icon name="smile" size={16} />
                <span>Mulai Verifikasi Wajah</span>
              </button>

              <button
                type="button"
                onClick={handleSimulateFace}
                className="inline-flex h-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-[#06865D]/35 bg-[#edf9f6] px-4 text-[13px] font-medium text-[#06865D] transition-colors hover:bg-[#ddf4ee]"
              >
                Simulasikan Verifikasi Wajah
              </button>
            </div>
          </div>
        )}
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-3 text-[13px] text-red-600"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="inline-flex h-[46px] cursor-pointer items-center justify-center rounded-[10px] bg-[#bdbdbd] px-8 text-[14px] font-medium text-white transition-colors hover:bg-[#a6a6a6] disabled:cursor-not-allowed disabled:opacity-70"
        >
          Kembali
        </button>

        <button
          type="button"
          disabled={!captured || submitting}
          onClick={onNext}
          className={[
            "inline-flex h-[46px] items-center justify-center rounded-[10px] px-7 text-[14px] font-semibold transition-all duration-200 ease-out motion-reduce:transition-none",
            captured && !submitting
              ? "cursor-pointer bg-[#06865D] text-white shadow-sm hover:bg-brand-600 active:scale-[0.98]"
              : "cursor-not-allowed bg-[#c7ccc9] text-white",
          ].join(" ")}
        >
          {submitting ? "Memverifikasi KYC..." : "Lanjutkan Verifikasi"}
        </button>
      </div>
    </div>
  );
}
