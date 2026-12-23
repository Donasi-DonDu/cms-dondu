import { useCallback } from "react";

import {
  readSavedCampaignIds,
  useSavedCampaignsStore,
} from "@/shared/stores/savedCampaignsStore";

export { readSavedCampaignIds };

export function useSavedCampaigns() {
  const savedIds = useSavedCampaignsStore((state) => state.savedIds);
  const toggle = useSavedCampaignsStore((state) => state.toggle);

  const isSaved = useCallback(
    (id: string) => savedIds.includes(id),
    [savedIds],
  );

  return { savedIds, isSaved, toggle };
}
