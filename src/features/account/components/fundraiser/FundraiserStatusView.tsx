import type {
  FundraiserApplicationStatus,
  FundraiserSubmissionSummary,
} from "@/features/account/types/fundraiser";
import { Icon } from "@/shared/components/ui/Icon";

interface FundraiserStatusViewProps {
  summary: FundraiserSubmissionSummary;
}

const MONTH_SHORT: Record<string, string> = {
  Januari: "Jan",
  Februari: "Feb",
  Maret: "Mar",
  April: "Apr",
  Mei: "Mei",
  Juni: "Jun",
  Juli: "Jul",
  Agustus: "Agu",
  September: "Sep",
  Oktober: "Okt",
  November: "Nov",
  Desember: "Des",
};

/** "20 November 2026, 10.22 WIB" -> "20 Nov 2026 • 10.22 WIB" */
function formatTimelineTimestamp(label: string): string {
  const match = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4}),\s*(.+)$/.exec(label.trim());
  if (!match) return label || "Baru saja";
  const [, day, month, year, time] = match;
  return `${day} ${MONTH_SHORT[month] ?? month} ${year} • ${time}`;
}

type ActiveApplicationStatus = Exclude<FundraiserApplicationStatus, "none">;

const STATUS_BADGE_MAP: Record<
  ActiveApplicationStatus,
  { label: string; className: string }
> = {
  pending_verification: {
    label: "Sedang Diverifikasi",
    className: "border-[#d9a441] bg-[#fef7e6] text-[#9a6700]",
  },
  pending: {
    label: "Sedang Diverifikasi",
    className: "border-[#d9a441] bg-[#fef7e6] text-[#9a6700]",
  },
  approved: {
    label: "Disetujui",
    className: "border-[#06865D]/40 bg-[#edf9f6] text-[#06865D]",
  },
  rejected: {
    label: "Perlu Perbaikan",
    className: "border-[#d94a4a]/40 bg-[#fef2f2] text-[#b91c1c]",
  },
};

type TimelineNodeState = "completed" | "active" | "pending";

interface TimelineStep {
  id: string;
  title: string;
  statusLabel: string;
  description: string;
  state: TimelineNodeState;
}

function buildTimelineSteps(
  summary: FundraiserSubmissionSummary,
): TimelineStep[] {
  const timestamp = formatTimelineTimestamp(summary.submittedAtLabel);
  const isApproved = summary.status === "approved";
  const isRejected = summary.status === "rejected";

  return [
    {
      id: "submitted",
      title: "Pengajuan Dikirim",
      statusLabel: timestamp,
      description:
        "Data dan persyaratan telah berhasil diterima oleh sistem Dondu.",
      state: "completed",
    },
    {
      id: "data-verification",
      title: "Verifikasi Data",
      statusLabel: timestamp,
      description:
        "Verifikasi email, KTP, wajah, data diri, dan rekening utama telah berhasil diselesaikan.",
      state: "completed",
    },
    {
      id: "admin-verification",
      title: "Verifikasi Admin",
      statusLabel: isApproved || isRejected ? "Selesai" : "Sedang Berlangsung",
      description:
        "Admin sedang memeriksa identitas, kelengkapan data, dan kesesuaian rekening yang digunakan.",
      state: isApproved || isRejected ? "completed" : "active",
    },
    {
      id: "approval",
      title: "Persetujuan",
      statusLabel: isApproved
        ? "Pengajuan disetujui"
        : isRejected
          ? "Perlu perbaikan data"
          : "Menunggu hasil verifikasi Admin",
      description:
        "Setelah pemeriksaan selesai, pengajuan akan disetujui atau dikembalikan untuk perbaikan jika terdapat data yang perlu dilengkapi.",
      state: isApproved ? "completed" : isRejected ? "active" : "pending",
    },
  ];
}

function TimelineStepIcon({ state }: { state: TimelineNodeState }) {
  if (state === "completed") {
    return (
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#06865D] text-white">
        <Icon name="check" size={16} strokeWidth={2.4} />
      </span>
    );
  }

  if (state === "active") {
    return (
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#06865D] text-white ring-4 ring-[#06865D]/15">
        <Icon name="clock" size={17} />
      </span>
    );
  }

  return (
    <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-black/15 bg-[#f3f4f6] text-black/40">
      <Icon name="clock" size={17} />
    </span>
  );
}

export function FundraiserStatusView({
  summary,
}: FundraiserStatusViewProps) {
  const activeStatus: ActiveApplicationStatus =
    summary.status === "none" ? "pending" : summary.status;
  const badge = STATUS_BADGE_MAP[activeStatus];
  const timelineSteps = buildTimelineSteps(summary);

  const summaryItems = [
    {
      id: "email",
      label: "Status Email",
      verified: summary.steps.emailVerified,
    },
    {
      id: "ktp",
      label: "Identitas KTP",
      verified: summary.steps.ktpVerified,
    },
    {
      id: "face",
      label: "Verifikasi Wajah",
      verified: summary.steps.faceVerified,
    },
    {
      id: "personal",
      label: "Data Diri",
      verified: summary.steps.personalDataVerified,
    },
    {
      id: "primary-account",
      label: "Rekening Utama",
      verified: summary.steps.primaryAccountVerified,
    },
    {
      id: "bank-account",
      label: "Jenis Akun",
      verified: summary.steps.bankAccountVerified,
    },
  ];

  return (
    <div>
      <h2 className="text-[18px] font-semibold text-black">
        Pengajuan Menjadi Penggalang Dana
      </h2>
      <p className="mt-1 text-[14px] text-black/80">
        Pengajuan terpisah dari status pendonasi. Akses penggalang baru aktif
        setelah disetujui Admin.
      </p>

      {/* Kartu Ringkasan Status Pengajuan */}
      <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-black/30 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-black sm:text-[16px]">
            Pengajuan Menjadi Penggalang Dana
          </h3>
          <p className="mt-1 text-[13px] text-black/65">
            Nomor pengajuan: {summary.registrationNumber || "-"} • Diajukan{" "}
            {summary.submittedAtLabel || "-"}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center self-start rounded-[6px] border px-4 py-1.5 text-[12.5px] font-medium sm:self-center ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>

      {/* Catatan revisi dari server (status rejected) */}
      {summary.status === "rejected" && summary.rejectionReason ? (
        <div
          role="alert"
          className="mt-3 rounded-[12px] border border-[#d94a4a]/40 bg-[#fef2f2] px-5 py-4"
        >
          <p className="text-[13.5px] font-semibold text-[#b91c1c]">
            Alasan perlu perbaikan
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#b91c1c]/85">
            {summary.rejectionReason}
          </p>
        </div>
      ) : null}

      {/* Linimasa Progres Verifikasi 4 Langkah */}
      <section aria-label="Progres Verifikasi Pengajuan" className="mt-6">
        <ol className="space-y-5">
          {timelineSteps.map((step, index) => {
            const isLast = index === timelineSteps.length - 1;
            const connectorClass =
              step.state === "completed"
                ? "border-l border-solid border-[#06865D]/45"
                : "border-l border-dashed border-black/25";

            return (
              <li key={step.id} className="relative flex items-start gap-4">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-8 -bottom-5 left-4 -translate-x-1/2 ${connectorClass}`}
                  />
                )}
                <TimelineStepIcon state={step.state} />
                <div className="min-w-0 pt-0.5">
                  <h4 className="text-[14.5px] font-semibold text-black">
                    {step.title}
                  </h4>
                  <p
                    className={`mt-0.5 text-[12px] font-medium ${
                      step.state === "active"
                        ? "text-[#06865D]"
                        : "text-black/55"
                    }`}
                  >
                    {step.statusLabel}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-black/70">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Kartu Ringkasan Pengajuan */}
      <section
        aria-labelledby="ringkasan-pengajuan-heading"
        className="mt-6 rounded-[12px] border border-black/30 bg-white p-5"
      >
        <h3
          id="ringkasan-pengajuan-heading"
          className="text-[15px] font-semibold text-black"
        >
          Ringkasan Pengajuan
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {summaryItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded-[8px] border border-black/20 bg-white px-4 py-3"
            >
              <span className="text-[12px] font-medium text-black/60">
                {item.label}
              </span>
              {item.verified ? (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#06865D]">
                  <Icon name="shield-check" size={16} />
                  <span>Terverifikasi</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-black/50">
                  <Icon name="clock" size={15} />
                  <span>Menunggu</span>
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Banner Informasi Penting */}
      <div className="mt-6 rounded-[12px] border border-black/25 bg-[#f7f7f7] px-5 py-4">
        <p className="text-[14px] font-semibold text-black">
          Informasi penting
        </p>
        <p className="mt-1 text-[13px] leading-relaxed text-black/75">
          Selama proses verifikasi berlangsung, fitur pembuatan Open Donasi belum
          dapat digunakan. Anda akan mendapatkan pemberitahuan apabila pengajuan
          disetujui atau membutuhkan perbaikan data.
        </p>
      </div>
    </div>
  );
}
