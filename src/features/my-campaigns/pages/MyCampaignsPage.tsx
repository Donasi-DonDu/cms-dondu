import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import { Icon } from "@/shared/components/ui/Icon";
import {
  deleteMyCampaign,
  getMyCampaigns,
  myCampaignStatusLabel,
  submitMyCampaign,
  type MyCampaign,
} from "@/features/my-campaigns/api/myCampaignsApi";
import { formatError } from "@/shared/lib/api-client";
import { formatRupiah } from "@/shared/utils/format";

const STATUS_BADGE: Record<string, string> = {
  draft: "border-black/25 bg-[#f3f4f6] text-black/70",
  under_review: "border-[#d9a441] bg-[#fef7e6] text-[#9a6700]",
  pending: "border-[#d9a441] bg-[#fef7e6] text-[#9a6700]",
  revision_needed: "border-[#d94a4a]/40 bg-[#fef2f2] text-[#b91c1c]",
  rejected: "border-[#d94a4a]/40 bg-[#fef2f2] text-[#b91c1c]",
  active: "border-[#06865D]/40 bg-[#edf9f6] text-[#06865D]",
  completed: "border-[#06865D]/40 bg-[#edf9f6] text-[#06865D]",
  paused: "border-[#d9a441] bg-[#fef7e6] text-[#9a6700]",
  archived: "border-black/25 bg-[#f3f4f6] text-black/70",
};

const DONATION_TYPE_LABEL: Record<string, string> = {
  money: "Dana",
  item: "Barang",
  both: "Dana & Barang",
};

export default function MyCampaignsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<MyCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromFallback, setFromFallback] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const result = await getMyCampaigns({ perPage: 10 });
    setItems(result.items);
    setFromFallback(result.fromFallback);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await getMyCampaigns({ perPage: 10 });
      if (cancelled) return;
      setItems(result.items);
      setFromFallback(result.fromFallback);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRetry = () => {
    setLoading(true);
    void load();
  };

  const handleSubmitReview = async (campaign: MyCampaign) => {
    if (busyId) return;
    setBusyId(campaign.id);
    setActionError(null);
    try {
      const updated = await submitMyCampaign(campaign.id);
      setItems((prev) =>
        prev.map((item) => (item.id === campaign.id ? updated : item)),
      );
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (campaign: MyCampaign) => {
    if (busyId) return;
    const confirmed = window.confirm(
      `Hapus campaign "${campaign.title}"? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;

    setBusyId(campaign.id);
    setActionError(null);
    try {
      await deleteMyCampaign(campaign.id);
      setItems((prev) => prev.filter((item) => item.id !== campaign.id));
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AccountShell activeTab="campaigns">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-black">
              Campaign Saya
            </h2>
            <p className="mt-1 text-[14px] text-black/80">
              Kelola open donasi yang kamu buat sebagai penggalang dana.
            </p>
          </div>

          <Link
            to="/campaign-saya/baru"
            className="inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-[10px] bg-[#06865D] px-5 text-[13.5px] font-semibold text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.98] motion-reduce:transition-none"
          >
            <Icon name="plus" size={16} />
            Buat Campaign
          </Link>
        </div>

        {actionError ? (
          <p
            role="alert"
            className="mt-4 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-3 text-[13px] text-red-600"
          >
            {actionError}
          </p>
        ) : null}

        {loading ? (
          <p className="mt-6 text-[13px] text-muted" role="status">
            Memuat campaign...
          </p>
        ) : fromFallback ? (
          <div className="mt-6 rounded-[14px] border border-dashed border-black/25 bg-[#fafafa] px-6 py-10 text-center">
            <p className="text-[14px] font-semibold text-black">
              Data campaign tidak tersedia
            </p>
            <p className="mt-1.5 text-[13px] text-black/70">
              Sesi kamu belum terhubung ke server. Muat ulang halaman atau
              login kembali.
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 cursor-pointer rounded-full bg-brand-500 px-5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-brand-600"
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-[14px] border border-dashed border-black/25 bg-[#fafafa] px-6 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-[#edf9f6] text-brand-500">
              <Icon name="heart-hand" size={22} />
            </span>
            <h3 className="mt-4 text-[16px] font-semibold text-black">
              Belum Ada Campaign
            </h3>
            <p className="mt-1.5 max-w-[420px] text-[13px] leading-relaxed text-black/70">
              Mulai penggalangan pertamamu dengan membuat open donasi, lalu
              lengkapi kebutuhan barang dan lokasi penyerahan.
            </p>
            <Link
              to="/campaign-saya/baru"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-[13px] font-semibold text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.98] motion-reduce:transition-none"
            >
              <Icon name="plus" size={16} />
              Buat Campaign Pertama
            </Link>
          </div>
        ) : (
          <ul className="mt-6 flex flex-col gap-4">
            {items.map((campaign) => {
              const badge =
                STATUS_BADGE[campaign.status] ?? STATUS_BADGE.draft;
              const isDraft = campaign.status === "draft";
              const isRevision = campaign.status === "revision_needed";
              const canSubmit = isDraft || isRevision;
              const busy = busyId === campaign.id;

              return (
                <li
                  key={campaign.id}
                  className="rounded-[14px] border border-black/25 bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[11.5px] font-semibold ${badge}`}
                        >
                          {myCampaignStatusLabel(campaign.status)}
                        </span>
                        <span className="rounded-full border border-brand-500 px-3 py-0.5 text-[11.5px] font-medium text-brand-500">
                          {DONATION_TYPE_LABEL[campaign.donation_type] ??
                            campaign.donation_type}
                        </span>
                        <span className="text-[11.5px] text-black/55">
                          {campaign.category_name}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-[15.5px] font-semibold text-black">
                        {campaign.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-black/70">
                        {campaign.description || "Belum ada deskripsi."}
                      </p>

                      <p className="mt-2 text-[12.5px] text-black/60">
                        Target {formatRupiah(campaign.target_amount)} •
                        Terkumpul {formatRupiah(campaign.collected_amount)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/campaign-saya/${campaign.id}`)}
                        className="cursor-pointer rounded-[8px] border border-black/25 px-3.5 py-2 text-[12.5px] font-medium text-black/80 transition-colors hover:border-brand-500 hover:text-brand-600"
                      >
                        Kelola
                      </button>
                      {canSubmit ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleSubmitReview(campaign)}
                          className="cursor-pointer rounded-[8px] bg-[#06865D] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {busy ? "Mengirim..." : "Ajukan Review"}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDelete(campaign)}
                        className="cursor-pointer rounded-[8px] border border-red-500/40 px-3.5 py-2 text-[12.5px] font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </AccountShell>
  );
}
