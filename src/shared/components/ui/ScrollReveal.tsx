import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export type RevealDirection = "up" | "left" | "right" | "scale";

interface ScrollRevealProps {
  children: ReactNode;
  direction?: RevealDirection;
  delayMs?: number;
  className?: string;
}

const HIDDEN_TRANSFORM: Record<RevealDirection, string> = {
  up: "translate-y-6 opacity-0",
  left: "-translate-x-6 translate-y-2 opacity-0",
  right: "translate-x-6 translate-y-2 opacity-0",
  scale: "scale-[0.96] translate-y-3 opacity-0",
};

/**
 * Pembungkus animasi scroll-reveal berbasis IntersectionObserver.
 * Mematuhi prefers-reduced-motion dan langsung tampil saat masuk viewport.
 */
export function ScrollReveal({
  children,
  direction = "up",
  delayMs = 0,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === "undefined") return true;
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    );
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={[
        "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]",
        isVisible ? "translate-x-0 translate-y-0 scale-100 opacity-100" : HIDDEN_TRANSFORM[direction],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
