import type { ReactNode } from "react";

interface SkeletonCrossfadeProps {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Transisi halus dari layer skeleton (fade + slight scale down) ke konten asli
 * (fade + unblur + slide up), mengikuti pola animasi widget skeleton.
 */
export function SkeletonCrossfade({
  loading,
  skeleton,
  children,
  className = "",
}: SkeletonCrossfadeProps) {
  return (
    <div className={`relative ${className}`} aria-busy={loading}>
      {loading ? (
        <div className="transition-all duration-500 ease-out opacity-100 scale-100">
          {skeleton}
        </div>
      ) : (
        <div
          className="transition-all duration-500 ease-out opacity-100 blur-0 translate-y-0"
          style={{ animation: "skeletonContentIn 480ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
