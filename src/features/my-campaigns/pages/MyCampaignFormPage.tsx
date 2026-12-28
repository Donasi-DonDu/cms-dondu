import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import { Icon } from "@/shared/components/ui/Icon";
import { getMasterData } from "@/features/catalog/api/masterDataApi";
import {
  createMyCampaign,
  getMyCampaign,
  updateMyCampaign,
  type MyCampaignInput,
} from "@/features/my-campaigns/api/myCampaignsApi";
import {
  formatError,
  getApiFieldErrors,
} from "@/shared/lib/api-client";

const DONATION_TYPE_OPTIONS = [
  { value: "money", label: "Donasi Dana" },
  { value: "item", label: "Donasi Barang" },
  { value: "both", label: "Dana & Barang" },
];

const inputClass =
  "mt-1.5 h-[44px] w-full rounded-[10px] border border-black/25 bg-white px-3.5 text-[14px] text-black transition-colors focus:border-[#06865D] focus:outline-none";

function fieldError(
  errors: Record<string, string>,
  ...keys: string[]
): string | null {
  for (const key of keys) {
    if (errors[key]) return errors[key];
  }
  return null;
}

export default function MyCampaignFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const campaignId = id ? Number(id) : null;
  const isEdit = campaignId !== null;

  const [categories, setCategories] = useState<
    { id: number; name: string }[]
  >([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [categoryId, setCategoryId] = useState<number | "">("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [donationType, setDonationType] = useState("money");
  const [targetAmount, setTargetAmount] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [purpose, setPurpose] = useState("");
  const [beneficiaries, setBeneficiaries] = useState("");
  const [fundUsagePlan, setFundUsagePlan] = useState("");

  useEffect(() => {
    void getMasterData().then((master) =>
      setCategories(
        master.campaign_categories.map(({ id: categoryIdValue, name }) => ({
          id: categoryIdValue,
          name,
        })),
      ),
    );
  }, []);

  useEffect(() => {
    if (!isEdit || campaignId === null) return;

    let cancelled = false;
    void getMyCampaign(campaignId)
      .then((campaign) => {
        if (cancelled) return;
        setCategoryId(campaign.category_id || "");
        setTitle(campaign.title);
        setDescription(campaign.description);
        setDonationType(campaign.donation_type || "money");
        setTargetAmount(
          campaign.target_amount ? String(campaign.target_amount) : "",
        );
        setStartDate(campaign.start_date);
        setEndDate(campaign.end_date);
        setPurpose(campaign.purpose ?? "");
        setBeneficiaries(campaign.beneficiaries ?? "");
        setFundUsagePlan(campaign.fund_usage_plan ?? "");
      })
      .catch((err: unknown) => {
        if (!cancelled) setFormError(formatError(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [campaignId, isEdit]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;

    setFormError(null);
    setFieldErrors({});

    if (typeof categoryId !== "number") {
      setFieldErrors({ category_id: "Pilih kategori campaign." });
      return;
    }
    if (!title.trim()) {
      setFieldErrors({ title: "Judul campaign wajib diisi." });
      return;
    }
    if (!description.trim()) {
      setFieldErrors({ description: "Deskripsi campaign wajib diisi." });
      return;
    }
    const target = Number(targetAmount.replace(/\D/g, ""));
    if (!target || target <= 0) {
      setFieldErrors({ target_amount: "Target dana harus lebih dari 0." });
      return;
    }
    if (!startDate || !endDate) {
      setFieldErrors({
        start_date: "Tanggal mulai dan selesai wajib diisi.",
      });
      return;
    }
    if (endDate < startDate) {
      setFieldErrors({ end_date: "Tanggal selesai harus setelah mulai." });
      return;
    }

    const input: MyCampaignInput = {
      category_id: categoryId,
      title: title.trim(),
      description: description.trim(),
      donation_type: donationType,
      target_amount: target,
      start_date: startDate,
      end_date: endDate,
      purpose: purpose.trim(),
      beneficiaries: beneficiaries.trim(),
      fund_usage_plan: fundUsagePlan.trim(),
    };

    setSaving(true);
    try {
      const campaign = isEdit
        ? await updateMyCampaign(campaignId!, input)
        : await createMyCampaign(input);
      navigate(`/campaign-saya/${campaign.id}`);
    } catch (err) {
      setFieldErrors(getApiFieldErrors(err));
      setFormError(formatError(err));
    } finally {
      setSaving(false);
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

        <h2 className="mt-4 text-[18px] font-semibold text-black">
          {isEdit ? "Ubah Campaign" : "Buat Campaign"}
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          Lengkapi data dasar open donasi. Kebutuhan barang dan lokasi
          penyerahan diatur di halaman kelola campaign.
        </p>

        {loading ? (
          <p className="mt-6 text-[13px] text-muted" role="status">
            Memuat data campaign...
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-6 rounded-[14px] border border-black/25 bg-white p-5 sm:p-6"
          >
            {formError ? (
              <p
                role="alert"
                className="mb-4 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-3 text-[13px] text-red-600"
              >
                {formError}
              </p>
            ) : null}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="campaign-category"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Kategori
                </label>
                <select
                  id="campaign-category"
                  value={categoryId === "" ? "" : String(categoryId)}
                  onChange={(event) =>
                    setCategoryId(
                      event.target.value ? Number(event.target.value) : "",
                    )
                  }
                  aria-invalid={
                    fieldError(fieldErrors, "category_id") ? "true" : "false"
                  }
                  className={inputClass}
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {fieldError(fieldErrors, "category_id") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "category_id")}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="campaign-type"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Jenis Donasi
                </label>
                <select
                  id="campaign-type"
                  value={donationType}
                  onChange={(event) => setDonationType(event.target.value)}
                  className={inputClass}
                >
                  {DONATION_TYPE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="campaign-title"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Judul Campaign
                </label>
                <input
                  id="campaign-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Contoh: Bantu Korban Bencana di Kalimantan"
                  aria-invalid={
                    fieldError(fieldErrors, "title") ? "true" : "false"
                  }
                  className={inputClass}
                />
                {fieldError(fieldErrors, "title") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "title")}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="campaign-description"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Deskripsi
                </label>
                <textarea
                  id="campaign-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={5}
                  placeholder="Jelaskan tujuan, penerima manfaat, dan rencana penggunaan dana..."
                  aria-invalid={
                    fieldError(fieldErrors, "description") ? "true" : "false"
                  }
                  className="mt-1.5 w-full rounded-[10px] border border-black/25 bg-white px-3.5 py-2.5 text-[14px] text-black transition-colors focus:border-[#06865D] focus:outline-none"
                />
                {fieldError(fieldErrors, "description") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "description")}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="campaign-purpose"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Tujuan Campaign
                </label>
                <input
                  id="campaign-purpose"
                  type="text"
                  value={purpose}
                  onChange={(event) => setPurpose(event.target.value)}
                  placeholder="Contoh: Bantuan darurat korban banjir"
                  aria-invalid={
                    fieldError(fieldErrors, "purpose") ? "true" : "false"
                  }
                  className={inputClass}
                />
                {fieldError(fieldErrors, "purpose") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "purpose")}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="campaign-beneficiaries"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Penerima Manfaat
                </label>
                <input
                  id="campaign-beneficiaries"
                  type="text"
                  value={beneficiaries}
                  onChange={(event) => setBeneficiaries(event.target.value)}
                  placeholder="Contoh: 500 keluarga terdampak"
                  aria-invalid={
                    fieldError(fieldErrors, "beneficiaries") ? "true" : "false"
                  }
                  className={inputClass}
                />
                {fieldError(fieldErrors, "beneficiaries") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "beneficiaries")}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="campaign-usage-plan"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Rencana Penggunaan Dana
                </label>
                <textarea
                  id="campaign-usage-plan"
                  value={fundUsagePlan}
                  onChange={(event) => setFundUsagePlan(event.target.value)}
                  rows={3}
                  placeholder="Contoh: Beras, air bersih, obat-obatan"
                  aria-invalid={
                    fieldError(fieldErrors, "fund_usage_plan")
                      ? "true"
                      : "false"
                  }
                  className="mt-1.5 w-full rounded-[10px] border border-black/25 bg-white px-3.5 py-2.5 text-[14px] text-black transition-colors focus:border-[#06865D] focus:outline-none"
                />
                {fieldError(fieldErrors, "fund_usage_plan") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "fund_usage_plan")}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="campaign-target"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Target Dana (Rp)
                </label>
                <input
                  id="campaign-target"
                  type="text"
                  inputMode="numeric"
                  value={targetAmount}
                  onChange={(event) =>
                    setTargetAmount(
                      event.target.value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, "."),
                    )
                  }
                  placeholder="10000000"
                  aria-invalid={
                    fieldError(fieldErrors, "target_amount") ? "true" : "false"
                  }
                  className={inputClass}
                />
                {fieldError(fieldErrors, "target_amount") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "target_amount")}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="campaign-start"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Tanggal Mulai
                </label>
                <input
                  id="campaign-start"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  aria-invalid={
                    fieldError(fieldErrors, "start_date") ? "true" : "false"
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="campaign-end"
                  className="block text-[13.5px] font-medium text-black"
                >
                  Tanggal Selesai
                </label>
                <input
                  id="campaign-end"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  aria-invalid={
                    fieldError(fieldErrors, "end_date") ? "true" : "false"
                  }
                  className={inputClass}
                />
                {fieldError(fieldErrors, "end_date", "start_date") ? (
                  <p className="mt-1.5 text-[12.5px] text-red-600">
                    {fieldError(fieldErrors, "end_date", "start_date")}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[10px] bg-[#06865D] px-6 text-[14px] font-semibold text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 motion-reduce:transition-none"
              >
                {saving
                  ? "Menyimpan..."
                  : isEdit
                    ? "Simpan Perubahan"
                    : "Buat Campaign"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/campaign-saya")}
                className="h-[44px] cursor-pointer rounded-[10px] border border-black/25 px-6 text-[14px] font-medium text-black/75 transition-colors hover:border-black/50 hover:text-black"
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </div>
    </AccountShell>
  );
}
