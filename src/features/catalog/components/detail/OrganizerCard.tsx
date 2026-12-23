import { useNavigate } from "react-router-dom";
import { Icon } from "@/shared/components/ui/Icon";
import { Button } from "@/shared/components/ui/Button";
import { getAuthToken } from "@/shared/lib/api-client";
import { getStoredAuthUser } from "@/shared/lib/auth";

interface OrganizerCardProps {
  organizer: string;
  campaignId?: string;
  onRequireLogin?: () => void;
}

export function OrganizerCard({
  organizer,
  campaignId,
  onRequireLogin,
}: OrganizerCardProps) {
  const navigate = useNavigate();

  const initials = organizer
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const chatTarget = campaignId
    ? `/katalog/chat?campaign_id=${encodeURIComponent(campaignId)}`
    : "/katalog/chat";

  const isLoggedIn = Boolean(getAuthToken() || getStoredAuthUser());

  const handleContactClick = () => {
    if (!isLoggedIn) {
      onRequireLogin?.();
      return;
    }

    navigate(chatTarget);
  };

  return (
    <article className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink sm:text-[16px]">
          Penggalang Dana
        </h2>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] font-medium tracking-wide text-brand-600">
          <Icon name="badge-check" size={11} />
          TERVERIFIKASI
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 text-[12.5px] font-semibold text-brand-600">
          {initials}
        </span>

        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-ink">
            {organizer}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            Campaign dari pengguna terverifikasi
          </p>
        </div>
      </div>

      <Button size="md" className="mt-4 w-full" onClick={handleContactClick}>
        Hubungi Penggalang
      </Button>
    </article>
  );
}