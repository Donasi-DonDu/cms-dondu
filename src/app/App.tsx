import { Suspense } from "react";
import { BrowserRouter } from "react-router-dom";

import {
  ResourceLoadingGate,
  RouteReadyMarker,
  RouteSuspenseFallback,
} from "@/shared/components/ui/ResourceLoadingGate";
import { AppRoutes, ScrollManager } from "@/app/router";

function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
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
