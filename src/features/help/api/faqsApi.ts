import { apiGet, type ApiResponse } from "@/shared/lib/api-client";
import type { HelpFaq } from "@/features/help/types";

function toStringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function toFaqId(raw: unknown, index: number): string {
  if (raw != null && String(raw).trim()) {
    return String(raw);
  }
  return `faq-${index + 1}`;
}

/**
 * Mengambil daftar FAQ publik dari `GET /faqs` dan menormalkannya ke bentuk
 * `HelpFaq`. Respons bisa berupa array langsung atau berbungkus objek
 * (mis. `{ data: [...] }`); baris tanpa `question`/`answer` dibuang.
 */
export async function getFaqItems(): Promise<HelpFaq[]> {
  const payload = await apiGet<ApiResponse<unknown>>("faqs");
  const data = payload?.data;

  const rows = Array.isArray(data)
    ? data
    : data && typeof data === "object" && Array.isArray((data as Record<string, unknown>).data)
      ? ((data as Record<string, unknown>).data as unknown[])
      : [];

  return rows
    .filter(
      (row): row is Record<string, unknown> =>
        Boolean(row) && typeof row === "object",
    )
    .map((entry, index) => ({
      id: toFaqId(entry.id, index),
      question: toStringValue(entry.question),
      answer: toStringValue(entry.answer),
    }))
    .filter((item) => item.question.length > 0 || item.answer.length > 0);
}
