import {
  ApiError,
  apiFetch,
  apiGet,
  apiPost,
  apiPut,
  extractApiPagination,
  getAuthToken,
  type ApiPagination,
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
  /** Paginasi dari `meta.pagination` (fallback `data.pagination`). */
  pagination?: ApiPagination;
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
  report_type?: "money";
  title?: string;
  description: string;
  amount_used: number;
  receiptFile?: File | null;
}

function authOptions() {
  return { token: getAuthToken() ?? undefined };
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

async function throwResponseError(
  response: Response,
  fallbackMessage: string,
): Promise<never> {
  const payload = (await response.json().catch(() => null)) as {
    message?: string;
    meta?: { message?: string; errors?: Record<string, unknown> };
  } | null;

  const fields: Record<string, string[]> = {};
  const serverErrors = payload?.meta?.errors;
  if (serverErrors && typeof serverErrors === "object") {
    for (const [key, messages] of Object.entries(serverErrors)) {
      if (Array.isArray(messages) && messages.length > 0) {
        fields[key] = messages.map(String);
      } else if (typeof messages === "string" && messages) {
        fields[key] = [messages];
      }
    }
  }

  throw new ApiError(
    payload?.meta?.message || payload?.message || fallbackMessage,
    response.status,
    fields,
  );
}

export async function getCampaignDonations(
  campaignId: number,
): Promise<CampaignDonationsResult> {
  try {
    const payload = await apiGet<unknown>(
      `fundraiser/campaigns/${campaignId}/donations`,
      authOptions(),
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

    // Bila penempatan eksplisit tersedia, utamakan itu.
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
      pagination: extractApiPagination(payload) ?? undefined,
    };
  } catch {
    return { donations: [], allocations: [], fromFallback: true };
  }
}

export async function receiveItemAllocation(
  allocationId: number,
): Promise<void> {
  await apiPut<unknown>(
    `fundraiser/item-allocations/${allocationId}/receive`,
    {},
    authOptions(),
  );
}

export async function setItemAllocationStatus(
  allocationId: number,
  status: AllocationStatus,
): Promise<void> {
  await apiPut<unknown>(
    `fundraiser/item-allocations/${allocationId}/status`,
    { status },
    authOptions(),
  );
}

export async function getWithdrawals(): Promise<WithdrawalRow[]> {
  const payload = await apiGet<unknown>(
    "fundraiser/withdrawals",
    authOptions(),
  );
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
      accountNumber: str(row.bank_account_number ?? row.account_number),
      accountHolderName: str(
        row.bank_account_name ?? row.account_holder_name ?? row.account_name,
      ),
      adminNotes: str(row.admin_notes),
      createdAt: str(row.created_at),
    };
  });
}

export async function createWithdrawal(
  input: WithdrawalInput,
): Promise<void> {
  await apiPost<unknown>(
    "fundraiser/withdrawals",
    {
      campaign_id: input.campaign_id,
      amount: input.amount,
      bank_name: input.bank_name.trim(),
      bank_account_number: input.account_number.trim(),
      bank_account_name: input.account_holder_name.trim(),
      ...(input.note?.trim()
        ? { purpose_note: input.note.trim() }
        : {}),
    },
    authOptions(),
  );
}

export async function getUsageReports(
  campaignId: number,
): Promise<UsageReportRow[]> {
  const payload = await apiGet<unknown>(
    `fundraiser/campaigns/${campaignId}/usage-reports`,
    authOptions(),
  );
  const data = unwrap(payload);
  return rows(data ?? payload).map((row) => {
    const description = str(row.description);
    const receipt =
      str(row.receipt_image_url) ||
      str(row.receipt_image) ||
      str(row.receipt_image_path);
    return {
      id: num(row.id),
      reportType: str(row.report_type, "money"),
      title:
        str(row.title) ||
        description.split(/\r?\n/)[0] ||
        "Laporan Penggunaan",
      description,
      amountUsed: num(row.amount_used),
      itemsDistributed: row.items_distributed ?? null,
      receiptImageUrl: receipt || null,
      reportedAt: str(row.reported_at ?? row.created_at),
    };
  });
}

export async function createUsageReport(
  campaignId: number,
  input: UsageReportInput,
): Promise<void> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Silakan login terlebih dahulu untuk mengirim laporan.");
  }

  const formData = new FormData();
  formData.append("report_type", "money");
  formData.append("amount_used", String(input.amount_used));

  const description = [input.title?.trim(), input.description.trim()]
    .filter(Boolean)
    .join("\n");
  formData.append("description", description);

  if (input.receiptFile) {
    formData.append("receipt_image", input.receiptFile);
  }

  const response = await apiFetch(
    `fundraiser/campaigns/${campaignId}/usage-reports`,
    {
      method: "POST",
      body: formData,
    },
    { token },
  );

  if (!response.ok) {
    await throwResponseError(
      response,
      "Gagal mengirim laporan penggunaan dana.",
    );
  }
}
