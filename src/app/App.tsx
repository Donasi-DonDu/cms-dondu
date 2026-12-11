import { Suspense, useEffect } from "react";
import { BrowserRouter, useNavigate } from "react-router-dom";

import {
  ResourceLoadingGate,
  RouteReadyMarker,
  RouteSuspenseFallback,
} from "@/shared/components/ui/ResourceLoadingGate";
import { AppRoutes, ScrollManager } from "@/app/router";
import { SessionWatchdog } from "@/app/SessionWatchdog";
import { SESSION_EXPIRED_EVENT } from "@/shared/lib/api-client";

/**
 * Menangkap event sesi kedaluwarsa (401 global dari api-client) lalu
 * mengarahkan pengguna kembali ke halaman beranda dalam keadaan belum
 * login (bukan ke halaman login).
 */
function SessionExpiredListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const onSessionExpired = () => {
      navigate("/", { replace: true });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, [navigate]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <SessionExpiredListener />
      <SessionWatchdog />
      <ResourceLoadingGate>
        <Suspense fallback={<RouteSuspenseFallback />}>
          <RouteReadyMarker />
          <AppRoutes />
        </Suspense>
      </ResourceLoadingGate>
    </BrowserRouter>
  );
}

export default App;
