import { useCallback, useState } from "react";
import type { AuthMode } from "@/features/landing/types";

interface UseAuthModalOptions {
  initialMode?: AuthMode;
}

export function useAuthModal({
  initialMode = "login",
}: UseAuthModalOptions = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const open = useCallback(
    (nextMode: AuthMode = initialMode) => {
      setMode(nextMode);
      setIsOpen(true);
    },
    [initialMode],
  );

  const close = useCallback(() => setIsOpen(false), []);

  const switchMode = useCallback((nextMode: AuthMode) => {
    setMode(nextMode);
  }, []);

  return { isOpen, mode, open, close, switchMode };
}

export default useAuthModal;
