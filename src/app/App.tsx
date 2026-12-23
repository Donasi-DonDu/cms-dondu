import { Suspense, useEffect } from "react";
import { BrowserRouter, useNavigate } from "react-router-dom";

import {
  ResourceLoadingGate,
  RouteReadyMarker,
  RouteSuspenseFallback,
} from "@/shared/components/ui/ResourceLoadingGate";
import { AppRoutes, ScrollManager } from "@/app/router";
import { SessionWatchdog } from "@/app/SessionWatchdog";
import { SESSION_EXPIRED_EVENT, SESSION_EXPIRED_NOTICE } from "@/shared/lib/api-client";

function SessionExpiredListener() {
  const navigate = useNavigate();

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
