export const DEFAULT_SKELETON_MIN_MS = 1200;

/**
 * Memastikan loading skeleton tampil minimal `minMs` milidetik agar animasi
 * shimmer dan transisi crossfade terlihat halus meski respons API sangat cepat.
 */
export async function waitMinSkeletonDuration(
  startedAt: number,
  minMs = DEFAULT_SKELETON_MIN_MS,
  signal?: AbortSignal,
): Promise<void> {
  const remaining = minMs - (Date.now() - startedAt);
  if (remaining <= 0 || signal?.aborted) return;

  await new Promise<void>((resolve) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, remaining);

    function onAbort() {
      window.clearTimeout(timer);
      resolve();
    }

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
