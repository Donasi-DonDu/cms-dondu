import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import {
  createItemDonation,
  fetchCampaignDonationMeta,
  type CampaignRequirementOption,
} from "@/shared/api/donationsApi";
import { getMasterData } from "@/features/catalog/api/masterDataApi";
import "../donation-illustration.css";
import {
  CATEGORIES,
  CATEGORY_FIELDS,
  HANDOVER_LOCATIONS,
  MAX_PHOTO_BYTES,
  STEP_TITLES,
  formatSubmittedAt,
} from "./data";
import type {
  CategoryId,
  DonationPhoto,
  DonasiBarangModalProps,
  HandoverLocation,
  Step,
} from "./types";
import { Stepper } from "./components/Stepper";
import { StepCategory } from "./components/StepCategory";
import { StepDetail } from "./components/StepDetail";
import { StepLocation } from "./components/StepLocation";
import { StepSuccess } from "./components/StepSuccess";

export function DonasiBarangModal({
  open,
  onClose,
  onViewHistory,
  campaignId,
  campaignTitle = "Kampanye Donasi",
}: DonasiBarangModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [categoryId, setCategoryId] = useState<CategoryId | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldError, setFieldError] = useState("");
  const [photo, setPhoto] = useState<DonationPhoto | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locationError, setLocationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [remoteLocations, setRemoteLocations] = useState<HandoverLocation[]>([]);
  const [masterLocations, setMasterLocations] = useState<HandoverLocation[]>([]);
  const [remoteRequirements, setRemoteRequirements] = useState<CampaignRequirementOption[]>([]);
  const [donationCode, setDonationCode] = useState("DND-26-581742");
  const [submittedAt, setSubmittedAt] = useState("");
  const [successView, setSuccessView] = useState<"qr" | "detail">("qr");
  const [showQr, setShowQr] = useState(true);
  const [copied, setCopied] = useState(false);

  const photoUrlRef = useRef<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const availableLocations =
    remoteLocations.length > 0
      ? remoteLocations
      : masterLocations.length > 0
        ? masterLocations
        : HANDOVER_LOCATIONS;

  const selectedCategory = CATEGORIES.find((item) => item.id === categoryId);
  const fields = categoryId ? CATEGORY_FIELDS[categoryId] : [];
  const selectedLocation = availableLocations.find(
    (item) => item.id === locationId,
  );

  const revokePhoto = useCallback(() => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    }
  }, []);

  const resetAll = useCallback(() => {
    setStep(1);
    setCategoryId(null);
    setValues({});
    setFieldError("");
    revokePhoto();
    setPhoto(null);
    setPhotoFile(null);
    setPhotoError("");
    setLocationId("");
    setLocationError("");
    setSubmitting(false);
    setDonationCode("DND-26-581742");
    setSubmittedAt("");
    setSuccessView("qr");
    setShowQr(true);
    setCopied(false);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [revokePhoto]);

  const handleClose = useCallback(() => {
    resetAll();
    onClose();
  }, [onClose, resetAll]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleClose, open]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();

    void getMasterData()
      .then((master) => {
        if (controller.signal.aborted) return;
        setMasterLocations(
          master.locations.map((location) => ({
            id: String(location.id),
            name: location.name || "Posko Resmi",
            address: location.address || location.city || "Alamat posko tersedia",
            time: location.operational_hours || "Setiap hari, 08:00 - 17:00",
            distance: location.city || "Posko Resmi",
          })),
        );
      })
      .catch(() => {
        // Pertahankan HANDOVER_LOCATIONS lokal saat offline.
      });

    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (!open || !campaignId) return;
    const controller = new AbortController();

    void fetchCampaignDonationMeta(campaignId, controller.signal).then((meta) => {
      if (controller.signal.aborted) return;
      setRemoteLocations(meta.locations);
      setRemoteRequirements(meta.requirements);
    });

    return () => controller.abort();
  }, [open, campaignId]);

  useEffect(
    () => () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    [],
  );

  const handleSelectCategory = (id: CategoryId) => {
    const initial: Record<string, string> = {};
    for (const field of CATEGORY_FIELDS[id]) {
      if (field.defaultValue) initial[field.key] = field.defaultValue;
    }
    setCategoryId(id);
    setValues(initial);
    setFieldError("");
  };

  const handleFieldChange = (key: string, next: string) => {
    setValues((prev) => ({ ...prev, [key]: next }));
    if (fieldError) setFieldError("");
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Ukuran foto melebihi 5 MB. Kompres dulu fotonya.");
      return;
    }

    revokePhoto();
    const url = URL.createObjectURL(file);
    photoUrlRef.current = url;
    setPhoto({ name: file.name, url });
    setPhotoFile(file);
    setPhotoError("");
  };

  const handleRemovePhoto = () => {
    revokePhoto();
    setPhoto(null);
    setPhotoFile(null);
    setPhotoError("");
  };

  const handleContinueToDetail = () => {
    if (!categoryId) {
      setFieldError("Pilih salah satu kategori barang terlebih dahulu.");
      return;
    }
    setStep(2);
  };

  const handleContinueToLocation = () => {
    const missing = fields.some(
      (field) =>
        field.kind === "text" && !(values[field.key] ?? "").trim(),
    );

    if (missing) {
      setFieldError("Lengkapi dulu kolom yang bertanda wajib diisi.");
      return;
    }

    setFieldError("");
    setStep(3);
  };

  const handleSelectLocation = (id: string) => {
    setLocationId(id);
    setLocationError("");
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!locationId) {
      setLocationError("Pilih salah satu lokasi penyerahan.");
      return;
    }

    const matchedRequirement =
      remoteRequirements.find((req) => {
        const label = selectedCategory?.label.toLowerCase() ?? "";
        return (
          req.categoryName?.toLowerCase().includes(label) ||
          req.itemName.toLowerCase().includes(label)
        );
      }) ?? remoteRequirements[0];

    setSubmitting(true);
    setLocationError("");
    try {
      const result = await createItemDonation({
        campaignId,
        requirementId: matchedRequirement?.id,
        locationId,
        categoryId: categoryId ?? "lainnya",
        categoryLabel: selectedCategory?.label ?? "Barang Donasi",
        values,
        photoFile,
      });

      setDonationCode(result.donationCode);
      setSubmittedAt(
        result.submittedAt
          ? formatSubmittedAt(new Date(result.submittedAt))
          : formatSubmittedAt(new Date()),
      );
      setSuccessView("qr");
      setShowQr(true);
      setCopied(false);
      setStep(4);
    } catch (error) {
      setLocationError(
        error instanceof Error
          ? error.message
          : "Gagal mengajukan donasi barang. Silakan coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    try {
      void navigator.clipboard.writeText(donationCode).then(() => {
        setCopied(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      });
    } catch {
      /* clipboard tidak tersedia pada konteks ini — abaikan */
    }
  };

  const handleViewHistory = () => {
    if (onViewHistory) onViewHistory();
    handleClose();
  };

  if (!open) return null;

  const summary = {
    barang: values.nama?.trim() || selectedCategory?.label || "-",
    jumlah: `${values.jumlah?.trim() || "0"} ${values.satuan ?? ""}`.trim(),
    lokasi: selectedLocation?.name ?? "-",
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-[1px] sm:p-5"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Modal Donasi Barang - ${campaignTitle}`}
    >
      {/* Modal Container */}
      <div
        className="relative flex h-[92vh] max-h-[860px] w-full max-w-[1000px] flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Tutup modal"
          className="absolute top-5 right-5 z-30 grid size-8 place-items-center rounded-full text-gray-700 transition hover:bg-gray-100 hover:text-gray-900 sm:top-6 sm:right-6"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="size-6"
          >
            <circle cx="12" cy="12" r="9.5" />
            <path d="M9 9l6 6M15 9l-6 6" strokeLinecap="round" />
          </svg>
        </button>

        <Stepper step={step} />

        {/* Main Content */}
        {step === 4 ? (
          <StepSuccess
            donationCode={donationCode}
            submittedAt={submittedAt}
            successView={successView}
            showQr={showQr}
            copied={copied}
            summary={summary}
            onCopyCode={handleCopyCode}
            onShowDetail={() => setSuccessView("detail")}
            onToggleQr={() => setShowQr((prev) => !prev)}
            onViewHistory={handleViewHistory}
          />
        ) : (
          /* STEP 1, 2 & 3 */
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden pr-6 pl-0 sm:pr-8 lg:grid-cols-[0.98fr_1.02fr] lg:gap-10 lg:pr-10">
            {/* LEFT COLUMN */}
            <div className="flex min-h-0 flex-col justify-between overflow-hidden pt-4">
              <div className="relative z-10 shrink-0 pl-6 sm:pl-8 lg:pl-10">
                <h2 className="text-2xl font-bold tracking-tight text-[#07875e] sm:text-[26px]">
                  {STEP_TITLES[step].title}
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-[13px]">
                  {STEP_TITLES[step].desc}
                </p>
              </div>

              <div className="relative mt-2 flex min-h-0 flex-1 items-end justify-start overflow-hidden">
                <img
                  src="/how-to-donate/donasi-Barang.svg"
                  alt="Ilustrasi donasi barang"
                  className="donation-illustration h-full w-full object-cover object-left-bottom"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-white/50 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-l from-white/80 via-transparent to-transparent"
                />
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain pt-4 pb-6 pl-6 pr-1 sm:pl-8 lg:pl-0">
              {step === 1 && (
                <StepCategory
                  categoryId={categoryId}
                  error={fieldError}
                  onSelect={handleSelectCategory}
                  onContinue={handleContinueToDetail}
                />
              )}

              {step === 2 && (
                <StepDetail
                  selectedCategory={selectedCategory}
                  fields={fields}
                  values={values}
                  error={fieldError}
                  photo={photo}
                  photoError={photoError}
                  onFieldChange={handleFieldChange}
                  onPhotoChange={handlePhotoChange}
                  onRemovePhoto={handleRemovePhoto}
                  onContinue={handleContinueToLocation}
                />
              )}

              {step === 3 && (
                <StepLocation
                  locations={availableLocations}
                  locationId={locationId}
                  error={locationError}
                  submitting={submitting}
                  onSelect={handleSelectLocation}
                  onSubmit={handleSubmit}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DonasiBarangModal;