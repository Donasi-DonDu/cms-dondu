import { create } from "zustand";

import {
  SESSION_EXPIRED_EVENT,
  SESSION_RESTORED_EVENT,
} from "@/shared/lib/api-client";
import {
  AUTH_CHANGED_EVENT,
  getStoredAuthUser,
  type StoredAuthUser,
} from "@/shared/lib/auth";

interface AuthState {
  user: StoredAuthUser | null;
  refresh: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: getStoredAuthUser(),
  refresh: () => set({ user: getStoredAuthUser() }),
}));

function syncFromStorage(): void {
  useAuthStore.getState().refresh();
}

window.addEventListener(SESSION_RESTORED_EVENT, syncFromStorage);
window.addEventListener(SESSION_EXPIRED_EVENT, syncFromStorage);
window.addEventListener(AUTH_CHANGED_EVENT, syncFromStorage);
window.addEventListener("storage", syncFromStorage);

export function useAuth(): StoredAuthUser | null {
  return useAuthStore((state) => state.user);
}

export function useIsAuthenticated(): boolean {
  return useAuthStore((state) => state.user !== null);
}
