import { Icon } from "@/shared/components/ui/Icon";
import {
  CATALOG_CATEGORIES,
  LOCATION_OPTIONS,
  SORT_OPTIONS,
} from "@/features/catalog/data/catalog";

interface CatalogFiltersProps {
  activeCategory: number;
  onCategoryChange: (index: number) => void;
  location: string;
  onLocationChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
}

interface SelectProps {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  widthClass: string;
}

/** Select pill dengan chevron di kanan (tampilan mengikuti desain). */
function PillSelect({ label, value, options, onChange }: SelectProps) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[34px] w-[108px] cursor-pointer appearance-none rounded-full border border-line bg-transparent pl-[14px] text-[11.5px] text-ink/80 transition-colors duration-200 hover:border-brand-300 focus:border-brand-400 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <Icon
        name="chevron-down"
        size={14}
        className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2 text-ink/70"
      />
    </div>
  );
}

export function CatalogFilters({
  activeCategory,
  onCategoryChange,
  location,
  onLocationChange,
  sort,
  onSortChange,
}: CatalogFiltersProps) {
  return (
    <div className="mt-4 rounded-2xl border border-line">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:min-h-[64px] sm:gap-4 sm:px-5 sm:py-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-[12.5px] font-medium text-ink">Filter</span>
          <PillSelect
            label="Filter lokasi"
            value={location}
            options={LOCATION_OPTIONS}
            onChange={onLocationChange}
            widthClass="w-[170px]"
          />
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[12.5px] font-medium text-ink">Urutkan</span>
          <PillSelect
            label="Urutkan campaign"
            value={sort}
            options={SORT_OPTIONS}
            onChange={onSortChange}
            widthClass="w-[160px]"
          />
        </div>
      </div>

      <div className="border-t border-line px-5 pt-4 pb-5">
        <p className="text-[12.5px] font-medium text-ink">Kategori</p>

        <div className="mt-3 flex flex-wrap gap-2.5" role="group" aria-label="Filter kategori">
          {CATALOG_CATEGORIES.map((category, index) => {
            const isActive = activeCategory === index;

            return (
              <button
                key={`${category}-${index}`}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(index)}
                className={[
                  "inline-flex items-center rounded-full px-4 py-2 text-[11.5px] transition-all duration-200 active:scale-[0.96]",
                  isActive
                    ? "bg-brand-500 font-medium text-white shadow-sm"
                    : "border border-line text-ink/70 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-600",
                ].join(" ")}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
