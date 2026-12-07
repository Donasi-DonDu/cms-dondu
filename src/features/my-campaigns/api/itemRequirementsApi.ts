import {
  apiDelete,
  apiGet,
  apiPost,
  apiPut,
} from "@/shared/lib/api-client";

export interface ItemRequirement {
  id: number;
  item_category_id: number;
  item_category_name?: string;
  item_name: string;
  specification: string;
  accepted_conditions: string[];
  unit: string;
  target_quantity: number;
  collected_quantity: number;
  progress_percentage: number;
}

export interface ItemRequirementInput {
  item_category_id: number;
  item_name: string;
  specification: string;
  accepted_conditions: string[];
  unit: string;
  target_quantity: number;
}

function unwrapList(payload: unknown): Record<string, unknown>[] {
  if (Array.isArray(payload)) {
    return payload.filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object",
    );
  }

  const envelope = payload as { data?: unknown } | undefined;
  if (Array.isArray(envelope?.data)) {
    return envelope.data.filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object",
    );
  }
  if (envelope?.data && typeof envelope.data === "object") {
    const inner = envelope.data as { data?: unknown };
    if (Array.isArray(inner.data)) {
      return inner.data.filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === "object",
      );
    }
  }
  return [];
}

function unwrapOne(payload: unknown): Record<string, unknown> | null {
  if (!payload || typeof payload !== "object") return null;
  const withData = payload as { data?: unknown };
  if (withData.data && typeof withData.data === "object") {
    return withData.data as Record<string, unknown>;
  }
  return payload as Record<string, unknown>;
}

function toRequirement(raw: Record<string, unknown>): ItemRequirement {
  const category = raw.item_category as Record<string, unknown> | undefined;
  const conditions = Array.isArray(raw.accepted_conditions)
    ? raw.accepted_conditions.filter(
        (condition): condition is string => typeof condition === "string",
      )
    : [];

  return {
    id: Number(raw.id) || 0,
    item_category_id: Number(raw.item_category_id ?? category?.id) || 0,
    item_category_name:
      typeof category?.name === "string" ? category.name : undefined,
    item_name: typeof raw.item_name === "string" ? raw.item_name : "",
    specification:
      typeof raw.specification === "string" ? raw.specification : "",
    accepted_conditions: conditions,
    unit: typeof raw.unit === "string" ? raw.unit : "pcs",
    target_quantity: Number(raw.target_quantity) || 0,
    collected_quantity: Number(raw.collected_quantity) || 0,
    progress_percentage: Number(raw.progress_percentage) || 0,
  };
}

function serialize(input: ItemRequirementInput): Record<string, unknown> {
  return {
    item_category_id: input.item_category_id,
    item_name: input.item_name.trim(),
    specification: input.specification.trim(),
    accepted_conditions: input.accepted_conditions,
    unit: input.unit.trim() || "pcs",
    target_quantity: input.target_quantity,
  };
}

/** Daftar kebutuhan barang campaign — `GET /api/my-campaigns/{campaign}/item-requirements`. */
export async function getItemRequirements(
  campaignId: number,
): Promise<ItemRequirement[]> {
  const payload = await apiGet<unknown>(
    `my-campaigns/${campaignId}/item-requirements`,
  );
  return unwrapList(payload).map(toRequirement);
}

/** Tambah kebutuhan barang — `POST /api/my-campaigns/{campaign}/item-requirements`. */
export async function createItemRequirement(
  campaignId: number,
  input: ItemRequirementInput,
): Promise<ItemRequirement> {
  const payload = await apiPost<unknown>(
    `my-campaigns/${campaignId}/item-requirements`,
    serialize(input),
  );
  const data = unwrapOne(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toRequirement(data);
}

/** Ubah kebutuhan barang — `PUT /api/my-campaigns/{campaign}/item-requirements/{requirement}`. */
export async function updateItemRequirement(
  campaignId: number,
  requirementId: number,
  input: ItemRequirementInput,
): Promise<ItemRequirement> {
  const payload = await apiPut<unknown>(
    `my-campaigns/${campaignId}/item-requirements/${requirementId}`,
    serialize(input),
  );
  const data = unwrapOne(payload);
  if (!data) throw new Error("Respons server tidak valid.");
  return toRequirement(data);
}

/** Hapus kebutuhan barang — `DELETE /api/my-campaigns/{campaign}/item-requirements/{requirement}`. */
export async function deleteItemRequirement(
  campaignId: number,
  requirementId: number,
): Promise<void> {
  await apiDelete<unknown>(
    `my-campaigns/${campaignId}/item-requirements/${requirementId}`,
  );
}
