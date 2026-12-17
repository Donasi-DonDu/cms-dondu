import { Suspense, useEffect } from "react";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";

import {
  ResourceLoadingGate,
  RouteReadyMarker,
  RouteSuspenseFallback,
} from "@/shared/components/ui/ResourceLoadingGate";
import { AppRoutes, ScrollManager } from "@/app/router";
import { SessionWatchdog } from "@/app/SessionWatchdog";
import { SESSION_EXPIRED_EVENT, SESSION_EXPIRED_NOTICE } from "@/shared/lib/api-client";

/**
 * Menangkap event sesi kedaluwarsa (401 global dari api-client) lalu
 * mengarahkan pengguna ke halaman beranda (belum masuk) beserta rute
 * asal dan pesan, agar tombol Masuk/Daftar tersedia dari situ.
 *
 * Catatan: guard halaman terproteksi bisa menimpa `state` ini pada render
 * yang sama; karena itu banner beranda membaca `peekSessionNotice()` yang
 * nilainya tetap benar siapa pun yang menang.
 */
function SessionExpiredListener() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onSessionExpired = () => {
      navigate("/", {
        replace: true,
        state: {
          from: location.pathname,
          notice: SESSION_EXPIRED_NOTICE,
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
