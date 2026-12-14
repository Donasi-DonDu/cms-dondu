import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

import { Icon } from "@/shared/components/ui/Icon";
import { LOCATION_OPTIONS, SORT_OPTIONS } from "@/features/catalog/data/catalog";

interface CatalogFiltersProps {
  activeCategory: string;
  onCategoryChange: (name: string) => void;
  categories: readonly string[];
  location: string;
  onLocationChange: (value: string) => void;
  locationOptions?: readonly string[];
  sort: string;
  onSortChange: (value: string) => void;
  sortOptions?: readonly string[];
}

interface SelectProps {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  align?: "left" | "right";
  isActive?: boolean;
}

/** Dropdown pill custom dengan panel listbox ter-style mengikuti desain DonDu. */
function PillSelect({
  label,
  value,
  options,
  onChange,
  align = "left",
  isActive = false,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, options.indexOf(value)),
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const openMenu = () => {
    setActiveIndex(Math.max(0, options.indexOf(value)));
    setIsOpen(true);
  };

  const handleSelect = (option: string) => {
    onChange(option);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (!isOpen) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % options.length);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
        break;
      case "Home":
        event.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (options[activeIndex] !== undefined) {
          handleSelect(options[activeIndex]);
        }
        break;
      case "Tab":
        setIsOpen(false);
        break;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        title={value}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={[
          "inline-flex h-[34px] w-[152px] cursor-pointer items-center justify-between gap-2 rounded-full border px-3.5 text-[11.5px] whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 sm:w-[164px]",
          isOpen
            ? "border-brand-500 bg-brand-50/50 font-medium text-brand-700 ring-2 ring-brand-100"
            : isActive
              ? "border-brand-400 bg-brand-50/40 font-medium text-brand-700 hover:border-brand-500"
              : "border-line bg-white text-ink/80 hover:border-brand-300 hover:bg-brand-50/30 hover:text-brand-600",
        ].join(" ")}
      >
        <span className="min-w-0 flex-1 truncate text-left">{value}</span>

        <Icon
          name="chevron-down"
          size={14}
          className={[
            "shrink-0 transition-transform duration-200",
            isOpen ? "rotate-180 text-brand-600" : "text-ink/70",
          ].join(" ")}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={label}
          className={[
            "catalog-dropdown-menu absolute top-[calc(100%+8px)] z-30 min-w-[max(100%,176px)] overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-[0_14px_34px_-12px_rgba(6,58,43,0.24)]",
            align === "right" ? "left-0 sm:right-0 sm:left-auto" : "left-0",
          ].join(" ")}
        >
          {options.map((option, index) => {
            const isSelected = option === value;
            const isHighlighted = index === activeIndex;

            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => handleSelect(option)}
                className={[
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-[12px] whitespace-nowrap transition-colors duration-150",
                  isSelected
                    ? "bg-brand-50 font-medium text-brand-700"
                    : isHighlighted
                      ? "bg-brand-50/50 text-brand-600"
                      : "text-ink/80 hover:bg-brand-50/50 hover:text-brand-600",
                ].join(" ")}
              >
                <span className="truncate">{option}</span>
                {isSelected && (
                  <Icon
                    name="check"
                    size={13}
                    className="shrink-0 text-brand-600"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CatalogFilters({
  activeCategory,
  onCategoryChange,
  categories,
  location,
  onLocationChange,
  locationOptions = LOCATION_OPTIONS,
  sort,
  onSortChange,
  sortOptions = SORT_OPTIONS,
}: CatalogFiltersProps) {
  return (
    <div className="relative z-20 mt-4 rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:min-h-[64px] sm:gap-4 sm:px-5 sm:py-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-[12.5px] font-medium text-ink">Filter</span>
          <PillSelect
            label="Filter lokasi"
            value={location}
            options={locationOptions}
            onChange={onLocationChange}
            isActive={location !== locationOptions[0]}
          />
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[12.5px] font-medium text-ink">Urutkan</span>
          <PillSelect
            label="Urutkan campaign"
            value={sort}
            options={sortOptions}
            onChange={onSortChange}
            align="right"
            isActive={sort !== sortOptions[0]}
          />
        </div>
      </div>

      <div className="border-t border-line px-5 pt-4 pb-5">
        <p className="text-[12.5px] font-medium text-ink">Kategori</p>

        <div className="mt-3 flex flex-wrap gap-2.5" role="group" aria-label="Filter kategori">
          {categories.map((category) => {
            const isActive = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(category)}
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