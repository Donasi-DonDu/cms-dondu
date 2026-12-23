import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import {
  createItemDonation,
  fetchCampaignDonationMeta,
  fetchItemDonationDetail,
  fetchMasterItemCategories,
  type CampaignRequirementOption,
  type MasterItemCategory,
} from "@/shared/api/donationsApi";
import "../donation-illustration.css";
import {
  CATEGORY_FIELDS,
  MAX_PHOTO_BYTES,
  STEP_TITLES,
  formatSubmittedAt,
} from "./data";
import type {
  CategoryDef,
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

function inferCategoryId(name?: string, type?: string): CategoryId {
  const text = (name ?? "").toLowerCase();
  if (text.includes("makan") || text.includes("beras") || text.includes("sembako") || text.includes("mie")) {
    return "makanan";
  }
  if (text.includes("minum") || text.includes("air")) return "minuman";
  if (text.includes("pakaian") || text.includes("baju") || text.includes("celana")) return "pakaian";
  if (text.includes("bersih") || text.includes("sabun") || text.includes("mandi")) return "kebersihan";
  if (text.includes("sekolah") || text.includes("buku") || text.includes("tulis")) return "sekolah";
  if (text.includes("bayi") || text.includes("popok") || text.includes("susu")) return "bayi";
  if (text.includes("sehat") || text.includes("obat") || text.includes("masker")) return "kesehatan";
  if (text.includes("elektronik") || text.includes("senter")) return "elektronik";
  if ((type ?? "").toLowerCase() === "food") return "makanan";
  return "lainnya";
}

function buildRequirementOptions(
  requirements: CampaignRequirementOption[],
  masterCategories: MasterItemCategory[],
): CategoryDef[] {
  if (requirements.length > 0) {
    return requirements.map((req) => {
      const inferredId = inferCategoryId(req.categoryName || req.itemName, req.categoryType);
      const remaining =
        req.targetQuantity !== undefined && req.collectedQuantity !== undefined
          ? Math.max(0, req.targetQuantity - req.collectedQuantity)
          : undefined;
      const rules: string[] = [];
      if (req.targetQuantity !== undefined) {
        rules.push(
          `Target kebutuhan: ${req.targetQuantity} ${req.unit ?? "pcs"}${
            remaining !== undefined ? ` (sisa ${remaining} ${req.unit ?? "pcs"})` : ""
          }`,
        );
      }
      if (req.acceptedConditions && req.acceptedConditions.length > 0) {
        rules.push(`Kondisi diterima: ${req.acceptedConditions.join(", ")}`);
      }
      if (req.specification) {
        rules.push(`Spesifikasi: ${req.specification}`);
      }

      return {
        id: inferredId,
        optionKey: `req-${req.id}`,
        requirementId: req.id,
        itemCategoryId: req.itemCategoryId,
        label: req.itemName,
        description: req.specification || req.categoryName || "Kebutuhan barang campaign",
        example: req.unit ? `Satuan: ${req.unit}` : "",
        unit: req.unit,
        icon: req.categoryIcon,
        rules,
      };
    });
  }

  return masterCategories.map((cat) => ({
    id: inferCategoryId(cat.name, cat.type),
    optionKey: `cat-${cat.id}`,
    itemCategoryId: cat.id,
    label: cat.name,
    description: cat.type === "food" ? "Kategori kebutuhan pangan" : "Kategori kebutuhan barang",
    example: cat.unit ? `Satuan dasar: ${cat.unit}` : "",
    unit: cat.unit,
    icon: cat.icon,
    rules: [],
  }));
}

export function DonasiBarangModal({
  open,
  onClose,
  onViewHistory,
  campaignId,
  campaignTitle = "Kampanye Donasi",
}: DonasiBarangModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [selectedCategory, setSelectedCategory] = useState<CategoryDef | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldError, setFieldError] = useState("");
  const [photo, setPhoto] = useState<DonationPhoto | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [locationId, setLocationId] = useState("");
  const [dropoffSchedule, setDropoffSchedule] = useState("");
  const [locationError, setLocationError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [metaError, setMetaError] = useState("");
  const [masterCategories, setMasterCategories] = useState<MasterItemCategory[]>([]);
  const [remoteLocations, setRemoteLocations] = useState<HandoverLocation[]>([]);
  const [remoteRequirements, setRemoteRequirements] = useState<CampaignRequirementOption[]>([]);
  const [donationId, setDonationId] = useState<number | string | undefined>(undefined);
  const [donationCode, setDonationCode] = useState("");
  const [donationStatus, setDonationStatus] = useState("scheduled");
  const [submittedAt, setSubmittedAt] = useState("");
  const [successView, setSuccessView] = useState<"qr" | "detail">("qr");
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [showQr, setShowQr] = useState(true);
  const [copied, setCopied] = useState(false);

  const photoUrlRef = useRef<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const categoryOptions = buildRequirementOptions(remoteRequirements, masterCategories);
  const categoryId = selectedCategory?.id ?? null;
  const fields = categoryId ? CATEGORY_FIELDS[categoryId] : [];
  const selectedLocation = remoteLocations.find((item) => item.id === locationId);

  const revokePhoto = useCallback(() => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    }
  }, []);

  const resetAll = useCallback(() => {
    setStep(1);
    setSelectedCategory(null);
    setValues({});
    setFieldError("");
    revokePhoto();
    setPhoto(null);
    setPhotoFile(null);
    setPhotoError("");
    setLocationId("");
    setDropoffSchedule("");
    setLocationError("");
    setSubmitting(false);
    setDonationId(undefined);
    setDonationCode("");
    setDonationStatus("scheduled");
    setSubmittedAt("");
    setSuccessView("qr");
    setLoadingDetail(false);
    setDetailError("");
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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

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

    const masterPromise = fetchMasterItemCategories(controller.signal).catch(
      () => [] as MasterItemCategory[],
    );
    const campaignPromise = campaignId
      ? fetchCampaignDonationMeta(campaignId, controller.signal)
          .then((meta) => ({ meta, error: "" }))
          .catch((err: unknown) => ({
            meta: { requirements: [], locations: [] },
            error:
              err instanceof Error
                ? err.message
                : "Gagal memuat detail kebutuhan campaign.",
          }))
      : Promise.resolve({
          meta: { requirements: [], locations: [] },
          error: "ID campaign tidak tersedia.",
        });

    void Promise.resolve()
      .then(() => {
        if (controller.signal.aborted) return;
        setLoadingMeta(true);
        setMetaError("");
        return Promise.all([masterPromise, campaignPromise]);
      })
      .then((result) => {
        if (!result || controller.signal.aborted) return;
        const [cats, campRes] = result;
        setMasterCategories(cats);
        setRemoteRequirements(campRes.meta.requirements);
        setRemoteLocations(campRes.meta.locations);
        if (campRes.error) {
          setMetaError(campRes.error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadingMeta(false);
        }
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

  const handleSelectCategory = (category: CategoryDef) => {
    const initial: Record<string, string> = {};
    for (const field of CATEGORY_FIELDS[category.id]) {
      if (field.defaultValue) initial[field.key] = field.defaultValue;
    }
    if (category.requirementId) {
      initial.nama = category.label;
    }
    if (category.unit) {
      initial.satuan = category.unit;
    }
    setSelectedCategory(category);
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
      (selectedCategory?.requirementId !== undefined
        ? remoteRequirements.find((req) => req.id === selectedCategory.requirementId)
        : undefined) ??
      remoteRequirements.find((req) => {
        const label = selectedCategory?.label.toLowerCase() ?? "";
        return (
          req.categoryName?.toLowerCase().includes(label) ||
          req.itemName.toLowerCase().includes(label)
        );
      }) ??
      remoteRequirements[0];

    setSubmitting(true);
    setLocationError("");
    try {
      const result = await createItemDonation({
        campaignId,
        requirementId: matchedRequirement?.id,
        locationId,
        categoryId: categoryId ?? "lainnya",
        categoryLabel: selectedCategory?.label ?? "Barang Donasi",
        values: {
          ...values,
          ...(dropoffSchedule ? { dropoff_schedule: dropoffSchedule } : {}),
        },
        photoFile,
      });

      setDonationId(result.id);
      setDonationCode(result.donationCode);
      setDonationStatus(result.status ?? "scheduled");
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

  const handleShowDetail = async () => {
    setSuccessView("detail");
    if (!donationId) return;
    setLoadingDetail(true);
    setDetailError("");
    try {
      const detail = await fetchItemDonationDetail(donationId);
      setDonationStatus(detail.status);
      if (detail.donationCode) {
        setDonationCode(detail.donationCode);
      }
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui status donasi dari server.",
      );
    } finally {
      setLoadingDetail(false);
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
            donationStatus={donationStatus}
            submittedAt={submittedAt}
            successView={successView}
            showQr={showQr}
            copied={copied}
            loadingDetail={loadingDetail}
            detailError={detailError}
            summary={summary}
            onCopyCode={handleCopyCode}
            onShowDetail={() => void handleShowDetail()}
            onToggleQr={() => setShowQr((prev) => !prev)}
            onViewHistory={handleViewHistory}
          />
        ) : (
          /* STEP 1, 2 & 3 */
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-3 overflow-hidden pr-6 pl-0 sm:pr-8 lg:grid-cols-[0.98fr_1.02fr] lg:grid-rows-none lg:gap-10 lg:pr-10">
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

              <div className="relative mt-2 hidden min-h-0 flex-1 items-end justify-start overflow-hidden lg:flex">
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
            {/* pr-4: ruang kanan cukup lebar supaya konten tidak tertimpa
                scrollbar overlay di tepi kanan kolom (lihat DonasiUangModal). */}
            <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain pt-4 pb-6 pl-6 pr-4 sm:pl-8 lg:pl-0">
              {step === 1 && (
                <StepCategory
                  categories={categoryOptions}
                  selectedKey={selectedCategory?.optionKey ?? null}
                  loading={loadingMeta}
                  fetchError={metaError}
                  error={fieldError}
                  onSelect={handleSelectCategory}
                  onContinue={handleContinueToDetail}
                />
              )}

              {step === 2 && (
                <StepDetail
                  selectedCategory={selectedCategory ?? undefined}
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
                  locations={remoteLocations}
                  locationId={locationId}
                  dropoffSchedule={dropoffSchedule}
                  loading={loadingMeta}
                  error={locationError}
                  submitting={submitting}
                  onSelect={handleSelectLocation}
                  onScheduleChange={setDropoffSchedule}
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