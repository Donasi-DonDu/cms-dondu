import {
  apiGet,
  apiPost,
  apiPut,
  buildUrl,
  getAuthToken,
} from "@/shared/lib/api-client";

export interface CampaignDonationRow {
  id: string;
  type: "money" | "item";
  donorName: string;
  amount: number;
  message: string;
  status: string;
  receivedAt: string;
}

export interface ItemAllocationRow {
  id: number;
  requirementId: number | null;
  itemName: string;
  quantity: number;
  unit: string;
  status: string;
  donorName: string;
  receivedAt: string;
}

export interface CampaignDonationsResult {
  donations: CampaignDonationRow[];
  allocations: ItemAllocationRow[];
  fromFallback: boolean;
}

export type AllocationStatus = "received" | "in_distribution" | "distributed";

export interface WithdrawalRow {
  id: number;
  campaignId: number;
  campaignTitle: string;
  amount: number;
  status: string;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  adminNotes: string;
  createdAt: string;
}

export interface WithdrawalInput {
  campaign_id: number;
  amount: number;
  bank_name: string;
  account_number: string;
  account_holder_name: string;
  note?: string;
}

export interface UsageReportRow {
  id: number;
  reportType: string;
  title: string;
  description: string;
  amountUsed: number;
  itemsDistributed: unknown;
  receiptImageUrl: string | null;
  reportedAt: string;
}

export interface UsageReportInput {
  report_type: "money" | "item";
  title: string;
  description: string;
  amount_used: number;
  receiptFile?: File | null;
}

function str(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function num(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function rows(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) {
    return value.filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object",
    );
  }
  if (value && typeof value === "object") {
    const inner = value as { data?: unknown };
    if (Array.isArray(inner.data)) {
      return inner.data.filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      );
    }
  }
  return [];
}

function unwrap(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const withData = payload as { data?: unknown };
  if (withData.data && typeof withData.data === "object") {
    return withData.data as Record<string, unknown>;
  }
  return payload as Record<string, unknown>;
}

/**
 * Monitoring campaign: daftar donasi masuk + alokasi barang —
 * `GET /api/fundraiser/campaigns/{id}/donations`.
 * Bentuk respons fleksibel (donations/allocations di level mana pun).
 */
export async function getCampaignDonations(
  campaignId: number,
): Promise<CampaignDonationsResult> {
  try {
    const payload = await apiGet<unknown>(
      `fundraiser/campaigns/${campaignId}/donations`,
    );
    const data = unwrap(payload);

    // Kumpulkan semua array di dalam payload untuk ditangani fleksibel.
    const search: unknown[] = [payload, data];
    if (data) {
      for (const value of Object.values(data)) search.push(value);
      const nested = data.progress as Record<string, unknown> | undefined;
      if (nested) {
        for (const value of Object.values(nested)) search.push(value);
      }
    }

    let donationRows: Record<string, unknown>[] = [];
    let allocationRows: Record<string, unknown>[] = [];

    for (const candidate of search) {
      if (Array.isArray(candidate) && candidate.length > 0) {
        const parsed = rows(candidate);
        const sample = parsed[0] as Record<string, unknown>;
        const keys = Object.keys(sample ?? {});
        const looksLikeAllocation =
          keys.includes("allocation_status") ||
          keys.includes("item_name") ||
          keys.includes("quantity");
        const looksLikeDonation =
          keys.includes("donor_name") ||
          keys.includes("amount") ||
          keys.includes("type");

        if (looksLikeAllocation && allocationRows.length === 0) {
          allocationRows = parsed;
        } else if (looksLikeDonation && donationRows.length === 0) {
          donationRows = parsed;
        }
      }
    }

    // Bila penempakan eksplisit tersedia, utamakan itu.
    if (data) {
      const explicitDonations =
        rows(data.donations).length > 0 ? rows(data.donations) : donationRows;
      const explicitAllocations =
        rows(data.item_allocations).length > 0
          ? rows(data.item_allocations)
          : rows(data.allocations).length > 0
            ? rows(data.allocations)
            : allocationRows;
      donationRows = explicitDonations;
      allocationRows = explicitAllocations;
    }

    return {
      donations: donationRows.map((row, index) => ({
        id: str(row.id, `donation-${index + 1}`),
        type: str(row.type, "money") === "item" ? "item" : "money",
        donorName: str(row.donor_name, "Donatur"),
        amount: num(row.amount),
        message: str(row.message),
        status: str(row.status, "received"),
        receivedAt: str(row.received_at ?? row.created_at),
      })),
      allocations: allocationRows.map((row) => {
        const requirement = row.item_requirement as
          | Record<string, unknown>
          | undefined;
        return {
          id: num(row.id),
          requirementId:
            row.requirement_id == null
              ? null
              : num(row.requirement_id ?? requirement?.id),
          itemName: str(row.item_name ?? requirement?.item_name, "Barang"),
          quantity: num(row.quantity ?? row.target_quantity),
          unit: str(row.unit ?? requirement?.unit, "pcs"),
          status: str(
            row.allocation_status ?? row.status,
            "waiting_delivery",
          ),
          donorName: str(row.donor_name, "-"),
          receivedAt: str(row.received_at),
        };
      }),
      fromFallback: false,
    };
  } catch {
    return { donations: [], allocations: [], fromFallback: true };
  }
}

/** Konfirmasi penerimaan barang — `PUT /api/fundraiser/item-allocations/{id}/receive`. */
export async function receiveItemAllocation(
  allocationId: number,
): Promise<void> {
  await apiPut<unknown>(`fundraiser/item-allocations/${allocationId}/receive`, {});
}

/** Transisi status alokasi (`received → in_distribution → distributed`) — `PUT /api/fundraiser/item-allocations/{id}/status`. */
export async function setItemAllocationStatus(
  allocationId: number,
  status: AllocationStatus,
): Promise<void> {
  await apiPut<unknown>(`fundraiser/item-allocations/${allocationId}/status`, {
    status,
  });
}

/** Daftar pencairan dana milik sendiri — `GET /api/fundraiser/withdrawals`. */
export async function getWithdrawals(): Promise<WithdrawalRow[]> {
  const payload = await apiGet<unknown>("fundraiser/withdrawals");
  const data = unwrap(payload);
  return rows(data ?? payload).map((row) => {
    const campaign = row.campaign as Record<string, unknown> | undefined;
    return {
      id: num(row.id),
      campaignId: num(row.campaign_id ?? campaign?.id),
      campaignTitle: str(campaign?.title, "Campaign"),
      amount: num(row.amount),
      status: str(row.status, "pending"),
      bankName: str(row.bank_name),
      accountNumber: str(row.account_number),
      accountHolderName: str(row.account_holder_name),
      adminNotes: str(row.admin_notes),
      createdAt: str(row.created_at),
    };
  });
}

/** Ajukan pencairan dana — `POST /api/fundraiser/withdrawals` (`available_balance` atomik, 422 bila kurang). */
export async function createWithdrawal(
  input: WithdrawalInput,
): Promise<void> {
  await apiPost<unknown>("fundraiser/withdrawals", {
    campaign_id: input.campaign_id,
    amount: input.amount,
    bank_name: input.bank_name.trim(),
    account_number: input.account_number.trim(),
    account_holder_name: input.account_holder_name.trim(),
    ...(input.note ? { note: input.note.trim() } : {}),
  });
}

/** Daftar laporan penggunaan — `GET /api/fundraiser/campaigns/{id}/usage-reports`. */
export async function getUsageReports(
  campaignId: number,
): Promise<UsageReportRow[]> {
  const payload = await apiGet<unknown>(
    `fundraiser/campaigns/${campaignId}/usage-reports`,
  );
  const data = unwrap(payload);
  return rows(data ?? payload).map((row) => ({
    id: num(row.id),
    reportType: str(row.report_type, "money"),
    title: str(row.title),
    description: str(row.description),
    amountUsed: num(row.amount_used),
    itemsDistributed: row.items_distributed ?? null,
    receiptImageUrl:
      typeof row.receipt_image_url === "string" && row.receipt_image_url
        ? row.receipt_image_url
        : null,
    reportedAt: str(row.reported_at ?? row.created_at),
  }));
}

/**
 * Unggah laporan penggunaan — `POST /api/fundraiser/campaigns/{id}/usage-reports`.
 * Bukti diunggah dulu ke `POST /uploads` (type `usage_report`), path-nya
 * dikirim bersama field laporan.
 */
export async function createUsageReport(
  campaignId: number,
  input: UsageReportInput,
): Promise<void> {
  const token = getAuthToken();

  if (input.receiptFile && token) {
    try {
      const formData = new FormData();
      formData.append("file", input.receiptFile);
      formData.append("type", "usage_report");

      const uploadResponse = await fetch(buildUrl("/uploads"), {
        method: "POST",
        headers: {
          Accept: "application/json",
          "ngrok-skip-browser-warning": "true",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (uploadResponse.ok) {
        const uploadPayload = (await uploadResponse.json().catch(() => null)) as {
          data?: { path?: string; url?: string | null };
          path?: string;
          url?: string | null;
        } | null;
        const receiptPath =
          uploadPayload?.data?.path ??
          uploadPayload?.path ??
          uploadPayload?.data?.url ??
          uploadPayload?.url;
        if (receiptPath) {
          await apiPost<unknown>(
            `fundraiser/campaigns/${campaignId}/usage-reports`,
            {
              report_type: input.report_type,
              title: input.title.trim(),
              description: input.description.trim(),
              amount_used: input.amount_used,
              receipt_image_path: receiptPath,
            },
            { token },
          );
          return;
        }
      }
    } catch (err) {
      // Galat 422 (validasi) diteruskan; gangguan jaringan lanjut tanpa bukti.
      if (err instanceof Error && "status" in err && (err as { status: number }).status === 422) {
        throw err;
      }
    }
  }

  await apiPost<unknown>(
    `fundraiser/campaigns/${campaignId}/usage-reports`,
    {
      report_type: input.report_type,
      title: input.title.trim(),
      description: input.description.trim(),
      amount_used: input.amount_used,
    },
  );
}
