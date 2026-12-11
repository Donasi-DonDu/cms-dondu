import { Suspense, useEffect } from "react";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";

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
 * mengarahkan pengguna ke halaman login beserta rute asal dan pesan.
 */
function SessionExpiredListener() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onSessionExpired = () => {
      navigate("/login", {
        replace: true,
        state: {
          from: location.pathname,
          notice: "Sesi kamu sudah berakhir. Silakan masuk kembali.",
        },
      });
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onSessionExpired);
  }, [navigate, location.pathname]);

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
