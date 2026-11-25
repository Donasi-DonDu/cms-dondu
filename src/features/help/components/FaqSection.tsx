import { useState } from "react";

import { Icon } from "@/features/landing/components/shared/Icon";
import { HELP_FAQ_ITEMS } from "@/features/help/data/help";

export function FaqSection() {
  const items = HELP_FAQ_ITEMS.filter((item) => item.isPublished);
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="help-faq-surface relative scroll-mt-[68px] py-14 sm:py-20"
    >
      <div className="container-x">
        <div className="text-center">
          <h2 className="text-[24px] leading-tight font-semibold text-brand-600 sm:text-[28px] lg:text-[32px]">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="mt-3 text-[12.5px] italic text-ink/70 sm:text-[13px]">
            Beberapa hal yang paling sering ditanyakan pengguna Dondu.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl border-t border-line">
          {items.map((item) => {
            const isOpen = openId === item.id;

            return (
              <div key={item.id} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    id={`help-faq-button-${item.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`help-faq-panel-${item.id}`}
                    onClick={() =>
                      setOpenId((current) =>
                        current === item.id ? null : item.id,
                      )
                    }
                    className="flex w-full items-start justify-between gap-6 py-5 text-left text-[13px] leading-snug font-medium text-ink transition hover:text-brand-600 sm:text-[14px]"
                  >
                    {item.question}
                    <span
                      className={[
                        "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border transition",
                        isOpen
                          ? "border-brand-500 bg-brand-500 text-white"
                          : "border-line bg-white text-muted",
                      ].join(" ")}
                      aria-hidden="true"
                    >
                      <Icon name={isOpen ? "close" : "plus"} size={14} />
                    </span>
                  </button>
                </h3>

                <div
                  id={`help-faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`help-faq-button-${item.id}`}
                  inert={!isOpen}
                  className={[
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0",
                  ].join(" ")}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-5 text-[12px] leading-relaxed text-muted">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
