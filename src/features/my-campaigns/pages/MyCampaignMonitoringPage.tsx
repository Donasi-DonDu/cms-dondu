import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AccountShell } from "@/features/account/components/AccountShell";
import { Icon } from "@/shared/components/ui/Icon";
import { getMyCampaign } from "@/features/my-campaigns/api/myCampaignsApi";
import {
  createUsageReport,
  createWithdrawal,
  getCampaignDonations,
  getUsageReports,
  getWithdrawals,
  receiveItemAllocation,
  setItemAllocationStatus,
  type AllocationStatus,
  type CampaignDonationRow,
  type ItemAllocationRow,
  type UsageReportRow,
  type WithdrawalRow,
} from "@/features/my-campaigns/api/monitoringApi";
import { formatError } from "@/shared/lib/api-client";
import { formatRupiah } from "@/shared/utils/format";

const inputClass =
  "mt-1.5 h-[42px] w-full rounded-[10px] border border-black/25 bg-white px-3.5 text-[13.5px] text-black transition-colors focus:border-[#06865D] focus:outline-none";

function formatDate(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

const ALLOCATION_STATUS_LABEL: Record<string, string> = {
  scheduled: "Dijadwalkan",
  waiting_delivery: "Menunggu Dikirim",
  received: "Diterima",
  in_distribution: "Didistribusikan",
  distributed: "Tersalurkan",
};

const WITHDRAWAL_STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Verifikasi",
  approved: "Disetujui",
  disbursed: "Dana Dicairkan",
  rejected: "Ditolak",
};

/** Status alokasi berikutnya dalam transisi berurutan; null bila sudah akhir. */
function nextAllocationStatus(status: string): AllocationStatus | null {
  if (status === "scheduled" || status === "waiting_delivery") return "received";
  if (status === "received") return "in_distribution";
  if (status === "in_distribution") return "distributed";
  return null;
}

export default function MyCampaignMonitoringPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const campaignId = id ? Number(id) : 0;

  const [title, setTitle] = useState("");
  const [donations, setDonations] = useState<CampaignDonationRow[]>([]);
  const [allocations, setAllocations] = useState<ItemAllocationRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>([]);
  const [reports, setReports] = useState<UsageReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Form pencairan
  const [wdAmount, setWdAmount] = useState("");
  const [wdBank, setWdBank] = useState("");
  const [wdAccount, setWdAccount] = useState("");
  const [wdHolder, setWdHolder] = useState("");
  const [wdSaving, setWdSaving] = useState(false);

  // Form laporan penggunaan
  const [rpType, setRpType] = useState<"money" | "item">("money");
  const [rpTitle, setRpTitle] = useState("");
  const [rpDescription, setRpDescription] = useState("");
  const [rpAmount, setRpAmount] = useState("");
  const [rpFile, setRpFile] = useState<File | null>(null);
  const [rpSaving, setRpSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const [campaign, donationsResult, withdrawalRows, reportRows] =
        await Promise.all([
          getMyCampaign(campaignId),
          getCampaignDonations(campaignId),
          getWithdrawals().catch(() => [] as WithdrawalRow[]),
          getUsageReports(campaignId).catch(() => [] as UsageReportRow[]),
        ]);
      setTitle(campaign.title);
      setDonations(donationsResult.donations);
      setAllocations(donationsResult.allocations);
      setWithdrawals(
        withdrawalRows.filter((row) => row.campaignId === campaignId),
      );
      setReports(reportRows);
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
        const [campaign, donationsResult, withdrawalRows, reportRows] =
          await Promise.all([
            getMyCampaign(campaignId),
            getCampaignDonations(campaignId),
            getWithdrawals().catch(() => [] as WithdrawalRow[]),
            getUsageReports(campaignId).catch(() => [] as UsageReportRow[]),
          ]);
        if (cancelled) return;
        setTitle(campaign.title);
        setDonations(donationsResult.donations);
        setAllocations(donationsResult.allocations);
        setWithdrawals(
          withdrawalRows.filter((row) => row.campaignId === campaignId),
        );
        setReports(reportRows);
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

  const handleAllocationAction = async (allocation: ItemAllocationRow) => {
    if (busyId) return;
    const next = nextAllocationStatus(allocation.status);
    if (!next) return;

    setBusyId(`allocation-${allocation.id}`);
    setActionError(null);
    try {
      if (next === "received") {
        await receiveItemAllocation(allocation.id);
      } else {
        await setItemAllocationStatus(allocation.id, next);
      }
      setAllocations((prev) =>
        prev.map((item) =>
          item.id === allocation.id ? { ...item, status: next } : item,
        ),
      );
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleWithdrawalSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (wdSaving) return;

    const amount = Number(wdAmount.replace(/\D/g, ""));
    if (!amount || amount <= 0) {
      setActionError("Nominal pencairan harus lebih dari 0.");
      return;
    }
    if (!wdBank.trim() || !wdAccount.trim() || !wdHolder.trim()) {
      setActionError("Data rekening (bank, nomor, nama pemilik) wajib diisi.");
      return;
    }

    setWdSaving(true);
    setActionError(null);
    try {
      await createWithdrawal({
        campaign_id: campaignId,
        amount,
        bank_name: wdBank,
        account_number: wdAccount,
        account_holder_name: wdHolder,
      });
      setWdAmount("");
      setWdBank("");
      setWdAccount("");
      setWdHolder("");
      const rows = await getWithdrawals().catch(() => [] as WithdrawalRow[]);
      setWithdrawals(rows.filter((row) => row.campaignId === campaignId));
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setWdSaving(false);
    }
  };

  const handleReportSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rpSaving) return;

    if (!rpTitle.trim()) {
      setActionError("Judul laporan wajib diisi.");
      return;
    }
    const amount = rpType === "money" ? Number(rpAmount.replace(/\D/g, "")) : 0;
    if (rpType === "money" && (!amount || amount <= 0)) {
      setActionError("Nominal dana yang digunakan harus lebih dari 0.");
      return;
    }

    setRpSaving(true);
    setActionError(null);
    try {
      await createUsageReport(campaignId, {
        report_type: rpType,
        title: rpTitle,
        description: rpDescription,
        amount_used: amount,
        receiptFile: rpFile,
      });
      setRpTitle("");
      setRpDescription("");
      setRpAmount("");
      setRpFile(null);
      const rows = await getUsageReports(campaignId).catch(
        () => [] as UsageReportRow[],
      );
      setReports(rows);
    } catch (err) {
      setActionError(formatError(err));
    } finally {
      setRpSaving(false);
    }
  };

  return (
    <AccountShell activeTab="campaigns">
      <div>
        <button
          type="button"
          onClick={() => navigate(`/campaign-saya/${campaignId}`)}
          className="group inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-brand-500 transition-colors hover:text-brand-600"
        >
          <Icon
            name="arrow-left"
            size={16}
            className="transition-transform group-hover:-translate-x-1"
          />
          Kembali ke Campaign
        </button>

        <h2 className="mt-4 text-[18px] font-semibold text-black">
          Monitoring Campaign
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          {title ||
            "Pantau donasi masuk, alokasi barang, pencairan dana, dan laporan penggunaan."}
        </p>

        {loading ? (
          <p className="mt-6 text-[13px] text-muted" role="status">
            Memuat monitoring...
          </p>
        ) : pageError ? (
          <div className="mt-6 rounded-[14px] border border-dashed border-black/25 bg-[#fafafa] px-6 py-10 text-center">
            <p className="text-[14px] font-semibold text-black">
              Monitoring tidak dapat dimuat
            </p>
            <p className="mt-1.5 text-[13px] text-black/70">{pageError}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setPageError(null);
                void load();
              }}
              className="mt-4 cursor-pointer rounded-full bg-brand-500 px-5 py-2 text-[13px] font-semibold text-white hover:bg-brand-600"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <>
            {actionError ? (
              <p
                role="alert"
                className="mt-4 rounded-[10px] border border-red-500/40 bg-red-50 px-4 py-3 text-[13px] text-red-600"
              >
                {actionError}
              </p>
            ) : null}

            {/* Donasi Masuk */}
            <section className="mt-6 rounded-[14px] border border-black/25 bg-white p-5">
              <h3 className="text-[15px] font-semibold text-black">
                Donasi Masuk
              </h3>
              {donations.length === 0 ? (
                <p className="mt-3 text-[13px] text-black/55">
                  Belum ada donasi masuk.
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {donations.map((donation) => (
                    <li
                      key={donation.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/15 px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-black">
                          {donation.donorName}
                          <span className="ml-2 rounded-full border border-brand-500 px-2 py-0.5 text-[10.5px] font-medium text-brand-500">
                            {donation.type === "item" ? "Barang" : "Dana"}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[12px] text-black/60">
                          {donation.type === "money"
                            ? formatRupiah(donation.amount)
                            : "Donasi barang"}
                          {donation.message ? ` • ${donation.message}` : ""}
                        </p>
                      </div>
                      <span className="shrink-0 text-[12px] text-black/55">
                        {formatDate(donation.receivedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Alokasi Barang */}
            <section className="mt-6 rounded-[14px] border border-black/25 bg-white p-5">
              <h3 className="text-[15px] font-semibold text-black">
                Alokasi Barang Masuk
              </h3>
              <p className="mt-1 text-[12.5px] text-black/65">
                Konfirmasi penerimaan, lalu lanjutkan status hingga barang
                tersalurkan.
              </p>

              {allocations.length === 0 ? (
                <p className="mt-3 text-[13px] text-black/55">
                  Belum ada alokasi barang.
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {allocations.map((allocation) => {
                    const next = nextAllocationStatus(allocation.status);
                    const busy = busyId === `allocation-${allocation.id}`;
                    const actionLabel =
                      next === "received"
                        ? "Terima Barang"
                        : next === "in_distribution"
                          ? "Mulai Distribusi"
                          : "Tandai Tersalurkan";

                    return (
                      <li
                        key={allocation.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/15 px-4 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-medium text-black">
                            {allocation.itemName}
                            <span className="ml-2 text-[12px] font-normal text-black/55">
                              {allocation.quantity} {allocation.unit}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[12px] text-black/60">
                            {allocation.donorName !== "-"
                              ? `Dari ${allocation.donorName} • `
                              : ""}
                            {ALLOCATION_STATUS_LABEL[allocation.status] ??
                              allocation.status}
                          </p>
                        </div>

                        {next ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleAllocationAction(allocation)}
                            className="shrink-0 cursor-pointer rounded-[8px] bg-[#06865D] px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                          >
                            {busy ? "Memproses..." : actionLabel}
                          </button>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-[#06865D]">
                            <Icon name="check-circle" size={15} />
                            Selesai
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Pencairan Dana */}
            <section className="mt-6 rounded-[14px] border border-black/25 bg-white p-5">
              <h3 className="text-[15px] font-semibold text-black">
                Pencairan Dana
              </h3>

              {withdrawals.length === 0 ? (
                <p className="mt-3 text-[13px] text-black/55">
                  Belum ada pengajuan pencairan.
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {withdrawals.map((withdrawal) => (
                    <li
                      key={withdrawal.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-black/15 px-4 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-black">
                          {formatRupiah(withdrawal.amount)}
                          <span className="ml-2 text-[12px] font-normal text-black/55">
                            {WITHDRAWAL_STATUS_LABEL[withdrawal.status] ??
                              withdrawal.status}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[12px] text-black/60">
                          {withdrawal.bankName} {withdrawal.accountNumber} •{" "}
                          {withdrawal.accountHolderName}
                          {withdrawal.adminNotes
                            ? ` • ${withdrawal.adminNotes}`
                            : ""}
                        </p>
                      </div>
                      <span className="shrink-0 text-[12px] text-black/55">
                        {formatDate(withdrawal.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={handleWithdrawalSubmit}
                noValidate
                className="mt-5 rounded-[12px] border border-dashed border-black/25 bg-[#fafafa] p-4"
              >
                <p className="text-[13px] font-semibold text-black">
                  Ajukan Pencairan
                </p>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="wd-amount"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Nominal (Rp)
                    </label>
                    <input
                      id="wd-amount"
                      type="text"
                      inputMode="numeric"
                      value={wdAmount}
                      onChange={(event) =>
                        setWdAmount(
                          event.target.value
                            .replace(/\D/g, "")
                            .replace(/\B(?=(\d{3})+(?!\d))/g, "."),
                        )
                      }
                      placeholder="500000"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wd-bank"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Bank
                    </label>
                    <input
                      id="wd-bank"
                      type="text"
                      value={wdBank}
                      onChange={(event) => setWdBank(event.target.value)}
                      placeholder="BCA"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wd-account"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Nomor Rekening
                    </label>
                    <input
                      id="wd-account"
                      type="text"
                      value={wdAccount}
                      onChange={(event) => setWdAccount(event.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="wd-holder"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Nama Pemilik Rekening
                    </label>
                    <input
                      id="wd-holder"
                      type="text"
                      value={wdHolder}
                      onChange={(event) => setWdHolder(event.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={wdSaving}
                  className="mt-4 cursor-pointer rounded-[8px] bg-[#06865D] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {wdSaving ? "Mengirim..." : "Ajukan Pencairan"}
                </button>
              </form>
            </section>

            {/* Laporan Penggunaan */}
            <section className="mt-6 rounded-[14px] border border-black/25 bg-white p-5">
              <h3 className="text-[15px] font-semibold text-black">
                Laporan Penggunaan
              </h3>

              {reports.length === 0 ? (
                <p className="mt-3 text-[13px] text-black/55">
                  Belum ada laporan penggunaan.
                </p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {reports.map((report) => (
                    <li
                      key={report.id}
                      className="rounded-[10px] border border-black/15 px-4 py-2.5"
                    >
                      <p className="text-[13.5px] font-medium text-black">
                        {report.title}
                        <span className="ml-2 rounded-full border border-brand-500 px-2 py-0.5 text-[10.5px] font-medium text-brand-500">
                          {report.reportType === "item" ? "Barang" : "Dana"}
                        </span>
                        {report.amountUsed > 0 ? (
                          <span className="ml-2 text-[12px] font-normal text-black/55">
                            {formatRupiah(report.amountUsed)}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[12px] text-black/60">
                        {report.description || "Tanpa deskripsi"} •{" "}
                        {formatDate(report.reportedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <form
                onSubmit={handleReportSubmit}
                noValidate
                className="mt-5 rounded-[12px] border border-dashed border-black/25 bg-[#fafafa] p-4"
              >
                <p className="text-[13px] font-semibold text-black">
                  Tambah Laporan
                </p>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="rp-type"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Jenis Laporan
                    </label>
                    <select
                      id="rp-type"
                      value={rpType}
                      onChange={(event) =>
                        setRpType(
                          event.target.value === "item" ? "item" : "money",
                        )
                      }
                      className={inputClass}
                    >
                      <option value="money">Dana</option>
                      <option value="item">Barang</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="rp-title"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Judul Laporan
                    </label>
                    <input
                      id="rp-title"
                      type="text"
                      value={rpTitle}
                      onChange={(event) => setRpTitle(event.target.value)}
                      placeholder="Contoh: Pembelian bantuan logistik"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="rp-description"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Deskripsi
                    </label>
                    <textarea
                      id="rp-description"
                      value={rpDescription}
                      onChange={(event) => setRpDescription(event.target.value)}
                      rows={3}
                      className="mt-1.5 w-full rounded-[10px] border border-black/25 bg-white px-3.5 py-2.5 text-[13.5px] text-black focus:border-[#06865D] focus:outline-none"
                    />
                  </div>

                  {rpType === "money" ? (
                    <div>
                      <label
                        htmlFor="rp-amount"
                        className="block text-[12.5px] font-medium text-black/80"
                      >
                        Dana Digunakan (Rp)
                      </label>
                      <input
                        id="rp-amount"
                        type="text"
                        inputMode="numeric"
                        value={rpAmount}
                        onChange={(event) =>
                          setRpAmount(
                            event.target.value
                              .replace(/\D/g, "")
                              .replace(/\B(?=(\d{3})+(?!\d))/g, "."),
                          )
                        }
                        placeholder="2500000"
                        className={inputClass}
                      />
                    </div>
                  ) : null}

                  <div>
                    <label
                      htmlFor="rp-file"
                      className="block text-[12.5px] font-medium text-black/80"
                    >
                      Bukti (opsional)
                    </label>
                    <input
                      id="rp-file"
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={(event) =>
                        setRpFile(event.target.files?.[0] ?? null)
                      }
                      className="mt-1.5 block w-full text-[12.5px] text-black/70 file:mr-3 file:cursor-pointer file:rounded-[8px] file:border-0 file:bg-[#edf9f6] file:px-3 file:py-2 file:text-[12.5px] file:font-medium file:text-brand-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={rpSaving}
                  className="mt-4 cursor-pointer rounded-[8px] bg-[#06865D] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {rpSaving ? "Mengirim..." : "Kirim Laporan"}
                </button>
              </form>
            </section>
          </>
        )}
      </div>
    </AccountShell>
  );
}
