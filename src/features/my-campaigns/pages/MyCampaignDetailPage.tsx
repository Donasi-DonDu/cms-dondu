import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import { Icon } from "@/shared/components/ui/Icon";
import { getMasterData } from "@/features/catalog/api/masterDataApi";
import {
  deleteMyCampaign,
  getMyCampaign,
  myCampaignStatusLabel,
  submitMyCampaign,
  type MyCampaign,
} from "@/features/my-campaigns/api/myCampaignsApi";
import {
  createItemRequirement,
  deleteItemRequirement,
  getItemRequirements,
  updateItemRequirement,
  type ItemRequirement,
} from "@/features/my-campaigns/api/itemRequirementsApi";
import {
  addCustomLocation,
  addMasterLocation,
  deleteCampaignLocation,
  getCampaignLocations,
  type CampaignLocation,
} from "@/features/my-campaigns/api/campaignLocationsApi";
import { formatError, getApiFieldErrors } from "@/shared/lib/api-client";

const STATUS_BADGE: Record<string, string> = {
  draft: "border-black/25 bg-[#f3f4f6] text-black/70",
  under_review: "border-[#d9a441] bg-[#fef7e6] text-[#9a6700]",
  revision_needed: "border-[#d94a4a]/40 bg-[#fef2f2] text-[#b91c1c]",
  rejected: "border-[#d94a4a]/40 bg-[#fef2f2] text-[#b91c1c]",
  active: "border-[#06865D]/40 bg-[#edf9f6] text-[#06865D]",
};

const inputClass =
  "mt-1.5 h-[42px] w-full rounded-[10px] border border-black/25 bg-white px-3.5 text-[13.5px] text-black transition-colors focus:border-[#06865D] focus:outline-none";

const CONDITION_OPTIONS = ["new", "used", "like_new"];

function conditionLabel(condition: string): string {
  switch (condition) {
    case "new":
      return "Baru";
    case "used":
      return "Bekas";
    case "like_new":
      return "Seperti Baru";
    default:
      return condition;
  }
}

interface RequirementFormState {
  item_category_id: number | "";
  item_name: string;
  specification: string;
  accepted_conditions: string[];
  unit: string;
  target_quantity: string;
}

const EMPTY_REQUIREMENT: RequirementFormState = {
  item_category_id: "",
  item_name: "",
  specification: "",
  accepted_conditions: ["new"],
  unit: "",
  target_quantity: "",
};

interface LocationFormState {
  name: string;
  address: string;
  city: string;
  pic_name: string;
  pic_phone: string;
  operational_hours: string;
}

const EMPTY_LOCATION: LocationFormState = {
  name: "",
  address: "",
  city: "",
  pic_name: "",
  pic_phone: "",
  operational_hours: "",
};

export default function MyCampaignDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const campaignId = id ? Number(id) : 0;

  const [campaign, setCampaign] = useState<MyCampaign | null>(null);
  const [requirements, setRequirements] = useState<ItemRequirement[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [itemCategories, setItemCategories] = useState<
    { id: number; name: string; unit: string }[]
  >([]);
  const [masterLocations, setMasterLocations] = useState<
    { id: number; name: string; city: string }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  const [reqForm, setReqForm] = useState<RequirementFormState>(
    EMPTY_REQUIREMENT,
  );
  const [reqEditingId, setReqEditingId] = useState<number | null>(null);
  const [reqError, setReqError] = useState<string | null>(null);
  const [reqFieldErrors, setReqFieldErrors] = useState<
    Record<string, string>
  >({});
  const [reqSaving, setReqSaving] = useState(false);

  const [locForm, setLocForm] = useState<LocationFormState>(EMPTY_LOCATION);
  const [locMasterId, setLocMasterId] = useState<number | "">("");
  const [locError, setLocError] = useState<string | null>(null);
  const [locSaving, setLocSaving] = useState(false);

  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isEditable =
    campaign?.status === "draft" || campaign?.status === "revision_needed";

  const loadAll = useCallback(async () => {
    try {
      const [campaignData, reqData, locData] = await Promise.all([
        getMyCampaign(campaignId),
        getItemRequirements(campaignId).catch(() => [] as ItemRequirement[]),
        getCampaignLocations(campaignId).catch(() => [] as CampaignLocation[]),
      ]);
      setCampaign(campaignData);
      setRequirements(reqData);
      setLocations(locData);
      setPageError(null);
    } catch (err) {
      setPageError(formatError(err));
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    if (!campaignId) return;
    let cancelled = false;

    void (async () => {
      try {
        const [campaignData, reqData, locData] = await Promise.all([
          getMyCampaign(campaignId),
          getItemRequirements(campaignId).catch(
            () => [] as ItemRequirement[],
          ),
          getCampaignLocations(campaignId).catch(
            () => [] as CampaignLocation[],
          ),
        ]);
        if (cancelled) return;
        setCampaign(campaignData);
        setRequirements(reqData);
        setLocations(locData);
        setPageError(null);
      } catch (err) {
        if (!cancelled) setPageError(formatError(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [campaignId]);

  const handleRetry = () => {
    setLoading(true);
    setPageError(null);
    void loadAll();
  };

  useEffect(() => {
    void getMasterData().then((master) => {
      setItemCategories(
        master.item_categories.map(({ id, name, unit }) => ({
          id,
          name,
          unit,
        })),
      );
      setMasterLocations(
        master.locations.map(({ id, name, city }) => ({ id, name, city })),
      );
    });
  }, []);

  // ── Kebutuhan barang ──

  const resetReqForm = () => {
    setReqForm(EMPTY_REQUIREMENT);
    setReqEditingId(null);
    setReqError(null);
    setReqFieldErrors({});
  };

  const handleReqSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (reqSaving) return;

    setReqError(null);
    setReqFieldErrors({});

    if (typeof reqForm.item_category_id !== "number") {
      setReqFieldErrors({ item_category_id: "Pilih kategori barang." });
      return;
    }
    if (!reqForm.item_name.trim()) {
      setReqFieldErrors({ item_name: "Nama barang wajib diisi." });
      return;
    }
    const target = Number(reqForm.target_quantity);
    if (!target || target <= 0) {
      setReqFieldErrors({ target_quantity: "Target jumlah harus lebih dari 0." });
      return;
    }
    if (reqForm.accepted_conditions.length === 0) {
      setReqFieldErrors({
        accepted_conditions: "Pilih setidaknya satu kondisi barang.",
      });
      return;
    }

    const payload = {
      item_category_id: reqForm.item_category_id,
      item_name: reqForm.item_name.trim(),
      specification: reqForm.specification.trim(),
      accepted_conditions: reqForm.accepted_conditions,
      unit: reqForm.unit.trim() || "pcs",
      target_quantity: target,
    };

    setReqSaving(true);
    try {
      if (reqEditingId) {
        const updated = await updateItemRequirement(
          campaignId,
          reqEditingId,
          payload,
        );
        setRequirements((prev) =>
          prev.map((item) => (item.id === reqEditingId ? updated : item)),
        );
      } else {
        const created = await createItemRequirement(campaignId, payload);
        setRequirements((prev) => [...prev, created]);
      }
      resetReqForm();
    } catch (err) {
      setReqFieldErrors(getApiFieldErrors(err));
      setReqError(formatError(err));
    } finally {
      setReqSaving(false);
    }
  };

  const handleReqDelete = async (requirement: ItemRequirement) => {
    if (reqSaving) return;
    const confirmed = window.confirm(
      `Hapus kebutuhan "${requirement.item_name}"?`,
    );
    if (!confirmed) return;

    setReqSaving(true);
    setReqError(null);
    try {
      await deleteItemRequirement(campaignId, requirement.id);
      setRequirements((prev) => prev.filter((item) => item.id !== requirement.id));
      if (reqEditingId === requirement.id) resetReqForm();
    } catch (err) {
      setReqError(formatError(err));
    } finally {
      setReqSaving(false);
    }
  };

  // ── Lokasi penyerahan ──

  const handleLocSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (locSaving) return;

    setLocError(null);

    if (typeof locMasterId === "number") {
      setLocSaving(true);
      try {
        const created = await addMasterLocation(campaignId, locMasterId);
        setLocations((prev) => [...prev, created]);
        setLocMasterId("");
      } catch (err) {
        setLocError(formatError(err));
      } finally {
        setLocSaving(false);
      }
      return;
    }

    if (!locForm.name.trim() || !locForm.address.trim()) {
      setLocError("Nama dan alamat lokasi wajib diisi.");
      return;
    }

    setLocSaving(true);
    try {
      const created = await addCustomLocation(campaignId, locForm);
      setLocations((prev) => [...prev, created]);
      setLocForm(EMPTY_LOCATION);
    } catch (err) {
      setLocError(formatError(err));
    } finally {
      setLocSaving(false);
    }
  };

  const handleLocDelete = async (location: CampaignLocation) => {
    if (locSaving) return;
    const confirmed = window.confirm(
      location.is_master
        ? `Lepas posko "${location.name}" dari campaign ini?`
        : `Hapus lokasi "${location.name}"?`,
    );
    if (!confirmed) return;

    setLocSaving(true);
    setLocError(null);
    try {
      await deleteCampaignLocation(campaignId, location.id);
      setLocations((prev) => prev.filter((item) => item.id !== location.id));
    } catch (err) {
      setLocError(formatError(err));
    } finally {
      setLocSaving(false);
    }
  };

  // ── Aksi campaign ──

  const handleSubmitReview = async () => {
    if (busy || !campaign) return;
    setBusy(true);
    setActionError(null);
    try {
      const updated = await submitMyCampaign(campaign.id);
      setCampaign(updated);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (busy || !campaign) return;
    const confirmed = window.confirm(
      `Hapus campaign "${campaign.title}"? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;

    setBusy(true);
    setActionError(null);
    try {
      await deleteMyCampaign(campaign.id);
      navigate("/campaign-saya");
    } catch (err) {
      setActionError(formatError(err));
      setBusy(false);
    }
  };

  return (
    <AccountShell activeTab="campaigns">
      <div>
        <button
          type="button"
          onClick={() => navigate("/campaign-saya")}
          className="group inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-brand-500 transition-colors hover:text-brand-600"
        >
          <Icon
            name="arrow-left"
            size={16}
            className="transition-transform group-hover:-translate-x-1"
          />
          Kembali ke Campaign Saya
        </button>

        {loading ? (
          <p className="mt-6 text-[13px] text-muted" role="status">
            Memuat campaign...
          </p>
        ) : pageError || !campaign ? (
          <div className="mt-6 rounded-[14px] border border-dashed border-black/25 bg-[#fafafa] px-6 py-10 text-center">
            <p className="text-[14px] font-semibold text-black">
              Campaign tidak dapat dimuat
            </p>
            <p className="mt-1.5 text-[13px] text-black/70">
              {pageError ?? "Data tidak ditemukan."}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 cursor-pointer rounded-full bg-brand-500 px-5 py-2 text-[13px] font-semibold text-white hover:bg-brand-600"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            {/* Ringkasan campaign */}
            <div className="mt-4 rounded-[14px] border border-black/25 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-0.5 text-[11.5px] font-semibold ${
                        STATUS_BADGE[campaign.status] ?? STATUS_BADGE.draft
                      }`}
                    >
                      {myCampaignStatusLabel(campaign.status)}
                    </span>
                    <span className="text-[11.5px] text-black/55">
                      {campaign.category_name}
                    </span>
                  </div>
                  <h2 className="mt-2 text-[17px] font-semibold text-black">
                    {campaign.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-black/70">
                    {campaign.description || "Belum ada deskripsi."}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/campaign-saya/${campaign.id}/monitoring`)
                    }
                    className="cursor-pointer rounded-[8px] border border-brand-500 px-3.5 py-2 text-[12.5px] font-medium text-brand-600 transition-colors hover:bg-[#edf9f6]"
                  >
                    Monitoring
                  </button>
                  {isEditable ? (
                    <button
                      type="button"
                      onClick={() => navigate(`/campaign-saya/${campaign.id}/edit`)}
                      className="cursor-pointer rounded-[8px] border border-black/25 px-3.5 py-2 text-[12.5px] font-medium text-black/80 transition-colors hover:border-brand-500 hover:text-brand-600"
                    >
                      Ubah Data
                    </button>
                  ) : null}
                  {isEditable ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleSubmitReview()}
                      className="cursor-pointer rounded-[8px] bg-[#06865D] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {busy ? "Mengirim..." : "Ajukan Review"}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleDelete()}
                    className="cursor-pointer rounded-[8px] border border-red-500/40 px-3.5 py-2 text-[12.5px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    Hapus
                  </button>
                </div>
              </div>

              {actionError ? (
                <p
                  role="alert"
                  className="mt-3 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-2.5 text-[12.5px] text-red-600"
                >
                  {actionError}
                </p>
              ) : null}

              {!isEditable ? (
                <p className="mt-3 text-[12.5px] text-black/55">
                  Campaign sedang ditinjau atau sudah aktif — kebutuhan barang
                  dan lokasi tidak dapat diubah untuk saat ini.
                </p>
              ) : null}
            </div>

            {/* Kebutuhan barang */}
            <section className="mt-6 rounded-[14px] border border-black/25 bg-white p-5">
              <h3 className="text-[15px] font-semibold text-black">
                Kebutuhan Barang
              </h3>
              <p className="mt-1 text-[12.5px] text-black/65">
                Daftar barang yang dibutuhkan penerima manfaat campaign ini.
              </p>

              {reqError ? (
                <p
                  role="alert"
                  className="mt-3 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-2.5 text-[12.5px] text-red-600"
                >
                  {reqError}
                </p>
              ) : null}

              {requirements.length === 0 ? (
                <p className="mt-4 text-[13px] text-black/55">
                  Belum ada kebutuhan barang.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {requirements.map((requirement) => (
                    <li
                      key={requirement.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/15 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-black">
                          {requirement.item_name}
                          <span className="ml-2 text-[12px] font-normal text-black/55">
                            {requirement.target_quantity} {requirement.unit}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[12px] text-black/60">
                          {requirement.item_category_name ?? "Kategori barang"}
                          {requirement.specification
                            ? ` • ${requirement.specification}`
                            : ""}
                          {" • "}
                          {requirement.accepted_conditions
                            .map(conditionLabel)
                            .join(", ") || "-"}
                        </p>
                      </div>

                      {isEditable ? (
                        <div className="flex shrink-0 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReqEditingId(requirement.id);
                              setReqForm({
                                item_category_id: requirement.item_category_id,
                                item_name: requirement.item_name,
                                specification: requirement.specification,
                                accepted_conditions:
                                  requirement.accepted_conditions.length > 0
                                    ? requirement.accepted_conditions
                                    : ["new"],
                                unit: requirement.unit,
                                target_quantity: String(
                                  requirement.target_quantity,
                                ),
                              });
                              setReqError(null);
                              setReqFieldErrors({});
                            }}
                            className="cursor-pointer rounded-[8px] border border-black/25 px-3 py-1.5 text-[12px] font-medium text-black/75 transition-colors hover:border-brand-500 hover:text-brand-600"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            disabled={reqSaving}
                            onClick={() => void handleReqDelete(requirement)}
                            className="cursor-pointer rounded-[8px] border border-red-500/40 px-3 py-1.5 text-[12px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-70"
                          >
                            Hapus
                          </button>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              {isEditable ? (
                <form
                  onSubmit={handleReqSubmit}
                  noValidate
                  className="mt-5 rounded-[12px] border border-dashed border-black/25 bg-[#fafafa] p-4"
                >
                  <p className="text-[13px] font-semibold text-black">
                    {reqEditingId
                      ? "Ubah Kebutuhan Barang"
                      : "Tambah Kebutuhan Barang"}
                  </p>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="req-category"
                        className="block text-[12.5px] font-medium text-black/80"
                      >
                        Kategori Barang
                      </label>
                      <select
                        id="req-category"
                        value={
                          reqForm.item_category_id === ""
                            ? ""
                            : String(reqForm.item_category_id)
                        }
                        onChange={(event) =>
                          setReqForm((prev) => ({
                            ...prev,
                            item_category_id: event.target.value
                              ? Number(event.target.value)
                              : "",
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="">Pilih kategori</option>
                        {itemCategories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      {reqFieldErrors.item_category_id ? (
                        <p className="mt-1 text-[12px] text-red-600">
                          {reqFieldErrors.item_category_id}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="req-name"
                        className="block text-[12.5px] font-medium text-black/80"
                      >
                        Nama Barang
                      </label>
                      <input
                        id="req-name"
                        type="text"
                        value={reqForm.item_name}
                        onChange={(event) =>
                          setReqForm((prev) => ({
                            ...prev,
                            item_name: event.target.value,
                          }))
                        }
                        placeholder="Contoh: Beras"
                        className={inputClass}
                      />
                      {reqFieldErrors.item_name ? (
                        <p className="mt-1 text-[12px] text-red-600">
                          {reqFieldErrors.item_name}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="req-spec"
                        className="block text-[12.5px] font-medium text-black/80"
                      >
                        Spesifikasi
                      </label>
                      <input
                        id="req-spec"
                        type="text"
                        value={reqForm.specification}
                        onChange={(event) =>
                          setReqForm((prev) => ({
                            ...prev,
                            specification: event.target.value,
                          }))
                        }
                        placeholder="Contoh: Kualitas medium"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="req-qty"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Target Jumlah
                        </label>
                        <input
                          id="req-qty"
                          type="number"
                          min={1}
                          value={reqForm.target_quantity}
                          onChange={(event) =>
                            setReqForm((prev) => ({
                              ...prev,
                              target_quantity: event.target.value,
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="req-unit"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Satuan
                        </label>
                        <input
                          id="req-unit"
                          type="text"
                          value={reqForm.unit}
                          onChange={(event) =>
                            setReqForm((prev) => ({
                              ...prev,
                              unit: event.target.value,
                            }))
                          }
                          placeholder="kg / pcs / dus"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    {reqFieldErrors.target_quantity ? (
                      <p className="text-[12px] text-red-600 sm:col-span-2">
                        {reqFieldErrors.target_quantity}
                      </p>
                    ) : null}

                    <fieldset className="sm:col-span-2">
                      <legend className="text-[12.5px] font-medium text-black/80">
                        Kondisi Diterima
                      </legend>
                      <div className="mt-2 flex flex-wrap gap-3">
                        {CONDITION_OPTIONS.map((condition) => {
                          const checked =
                            reqForm.accepted_conditions.includes(condition);
                          return (
                            <label
                              key={condition}
                              className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] text-black/75"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(event) =>
                                  setReqForm((prev) => ({
                                    ...prev,
                                    accepted_conditions: event.target.checked
                                      ? [
                                          ...prev.accepted_conditions,
                                          condition,
                                        ]
                                      : prev.accepted_conditions.filter(
                                          (value) => value !== condition,
                                        ),
                                  }))
                                }
                                className="size-4 accent-[#06865D]"
                              />
                              {conditionLabel(condition)}
                            </label>
                          );
                        })}
                      </div>
                      {reqFieldErrors.accepted_conditions ? (
                        <p className="mt-1 text-[12px] text-red-600">
                          {reqFieldErrors.accepted_conditions}
                        </p>
                      ) : null}
                    </fieldset>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="submit"
                      disabled={reqSaving}
                      className="cursor-pointer rounded-[8px] bg-[#06865D] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {reqSaving
                        ? "Menyimpan..."
                        : reqEditingId
                          ? "Simpan Perubahan"
                          : "Tambah"}
                    </button>
                    {reqEditingId ? (
                      <button
                        type="button"
                        onClick={resetReqForm}
                        className="cursor-pointer rounded-[8px] border border-black/25 px-4 py-2 text-[12.5px] font-medium text-black/70"
                      >
                        Batal
                      </button>
                    ) : null}
                  </div>
                </form>
              ) : null}
            </section>

            {/* Lokasi penyerahan */}
            <section className="mt-6 rounded-[14px] border border-black/25 bg-white p-5">
              <h3 className="text-[15px] font-semibold text-black">
                Lokasi Penyerahan Barang
              </h3>
              <p className="mt-1 text-[12.5px] text-black/65">
                Pilih posko DonDu atau tambahkan lokasi kustom campaign.
              </p>

              {locError ? (
                <p
                  role="alert"
                  className="mt-3 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-2.5 text-[12.5px] text-red-600"
                >
                  {locError}
                </p>
              ) : null}

              {locations.length === 0 ? (
                <p className="mt-4 text-[13px] text-black/55">
                  Belum ada lokasi penyerahan.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-2.5">
                  {locations.map((location) => (
                    <li
                      key={location.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/15 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-black">
                          {location.name}
                          {location.is_master ? (
                            <span className="ml-2 rounded-full border border-brand-500 px-2 py-0.5 text-[10.5px] font-medium text-brand-500">
                              Posko DonDu
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-0.5 text-[12px] text-black/60">
                          {location.address}
                          {location.city ? `, ${location.city}` : ""}
                          {location.pic_name
                            ? ` • PIC: ${location.pic_name}`
                            : ""}
                          {location.operational_hours
                            ? ` • ${location.operational_hours}`
                            : ""}
                        </p>
                      </div>

                      {isEditable ? (
                        <button
                          type="button"
                          disabled={locSaving}
                          onClick={() => void handleLocDelete(location)}
                          className="shrink-0 cursor-pointer rounded-[8px] border border-red-500/40 px-3 py-1.5 text-[12px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-70"
                        >
                          {location.is_master ? "Lepas" : "Hapus"}
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}

              {isEditable ? (
                <form
                  onSubmit={handleLocSubmit}
                  noValidate
                  className="mt-5 rounded-[12px] border border-dashed border-black/25 bg-[#fafafa] p-4"
                >
                  <p className="text-[13px] font-semibold text-black">
                    Tambah Lokasi
                  </p>

                  <div className="mt-3">
                    <label
                      htmlFor="loc-master"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Posko DonDu (opsional)
                    </label>
                    <select
                      id="loc-master"
                      value={locMasterId === "" ? "" : String(locMasterId)}
                      onChange={(event) =>
                        setLocMasterId(
                          event.target.value ? Number(event.target.value) : "",
                        )
                      }
                      className={inputClass}
                    >
                      <option value="">Pilih posko / isi lokasi kustom</option>
                      {masterLocations.map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name}
                          {location.city ? ` — ${location.city}` : ""}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1 text-[11.5px] text-black/50">
                      Memilih posko langsung menambahkannya. Kosongkan untuk
                      mengisi lokasi kustom di bawah.
                    </p>
                  </div>

                  {typeof locMasterId !== "number" ? (
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="loc-name"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Nama Lokasi
                        </label>
                        <input
                          id="loc-name"
                          type="text"
                          value={locForm.name}
                          onChange={(event) =>
                            setLocForm((prev) => ({
                              ...prev,
                              name: event.target.value,
                            }))
                          }
                          placeholder="Contoh: Gudang DonDu"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="loc-city"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Kota
                        </label>
                        <input
                          id="loc-city"
                          type="text"
                          value={locForm.city}
                          onChange={(event) =>
                            setLocForm((prev) => ({
                              ...prev,
                              city: event.target.value,
                            }))
                          }
                          placeholder="Contoh: Palangkaraya"
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="loc-address"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Alamat
                        </label>
                        <input
                          id="loc-address"
                          type="text"
                          value={locForm.address}
                          onChange={(event) =>
                            setLocForm((prev) => ({
                              ...prev,
                              address: event.target.value,
                            }))
                          }
                          placeholder="Jl. Contoh No. 1"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="loc-pic-name"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Nama PIC
                        </label>
                        <input
                          id="loc-pic-name"
                          type="text"
                          value={locForm.pic_name}
                          onChange={(event) =>
                            setLocForm((prev) => ({
                              ...prev,
                              pic_name: event.target.value,
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="loc-pic-phone"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Telepon PIC
                        </label>
                        <input
                          id="loc-pic-phone"
                          type="tel"
                          value={locForm.pic_phone}
                          onChange={(event) =>
                            setLocForm((prev) => ({
                              ...prev,
                              pic_phone: event.target.value,
                            }))
                          }
                          placeholder="+628123456789"
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="loc-hours"
                          className="block text-[12.5px] font-medium text-black/80"
                        >
                          Jam Operasional
                        </label>
                        <input
                          id="loc-hours"
                          type="text"
                          value={locForm.operational_hours}
                          onChange={(event) =>
                            setLocForm((prev) => ({
                              ...prev,
                              operational_hours: event.target.value,
                            }))
                          }
                          placeholder="Senin-Sabtu 08:00-17:00"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={locSaving}
                    className="mt-4 cursor-pointer rounded-[8px] bg-[#06865D] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {locSaving ? "Menambahkan..." : "Tambah Lokasi"}
                  </button>
                </form>
              ) : null}
            </section>
          </>
        )}
      </div>
    </AccountShell>
  );
}
