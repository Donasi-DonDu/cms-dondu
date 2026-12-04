import { Icon } from "@/features/landing/components/shared/Icon";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** Deretan nomor halaman dengan navigasi Previous dan Next. */
function buildPages(page: number, totalPages: number): (number | "ellipsis")[] {
  if (totalPages <= 4) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis")[] = [1, 2, 3];

  if (page > 3) {
    pages.length = 0;
    pages.push(1, "ellipsis", page - 1, page, page + 1);
  }

  if (page + 1 < totalPages) pages.push("ellipsis");

  pages.push(totalPages);

  return pages.filter((item, index, all) => item !== "ellipsis" || all[index - 1] !== "ellipsis");
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const items = buildPages(page, totalPages);
  const navButtonClass =
    "group inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[12px] text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-600 active:scale-[0.95] disabled:pointer-events-none disabled:opacity-50";

  return (
    <nav className="mt-8 flex items-center justify-end gap-2" aria-label="Navigasi halaman">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={navButtonClass}
      >
        <Icon name="chevron-left" size={12} />
        Previous
      </button>

      {items.map((item, index) =>
        item === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg border border-line text-[12px] text-muted"
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? "page" : undefined}
            onClick={() => onChange(item)}
            className={[
              "grid size-8 place-items-center rounded-lg border text-[12px] transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.94]",
              item === page
                ? "border-brand-500 bg-brand-500 font-medium text-white shadow-sm"
                : "border-line bg-white text-muted hover:border-brand-300 hover:text-brand-600",
            ].join(" ")}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={navButtonClass}
      >
        Next
        <Icon name="chevron-right" size={12} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </button>
    </nav>
  );
}
