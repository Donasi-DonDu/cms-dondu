import { useEffect, useState } from "react";

import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { Icon } from "@/shared/components/ui/Icon";
import { getFaqItems } from "@/features/help/api/faqsApi";
import type { HelpFaq } from "@/features/help/types";

export function FaqSection() {
  const [items, setItems] = useState<HelpFaq[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void getFaqItems()
      .then((faqs) => {
        if (!active) return;
        setItems(faqs);
        setOpenId((current) => current ?? faqs[0]?.id ?? null);
      })
      .catch(() => {
        if (active) {
          setErrorMessage("Gagal memuat FAQ. Silakan muat ulang halaman.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="faq"
      className="help-faq-surface relative scroll-mt-[68px] py-14 sm:py-20"
    >
      <div className="container-x">
        <ScrollReveal direction="up">
          <div className="text-center">
            <h2 className="text-[24px] leading-tight font-semibold text-brand-600 sm:text-[28px] lg:text-[32px]">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-3 text-[12.5px] italic text-ink/70 sm:text-[13px]">
              Beberapa hal yang paling sering ditanyakan pengguna Dondu.
            </p>
          </div>
        </ScrollReveal>

        <div className="mx-auto mt-10 max-w-3xl border-t border-line">
          {isLoading ? (
            <div
              role="status"
              aria-busy="true"
              className="divide-y divide-line py-2"
            >
              {[0, 1, 2].map((index) => (
                <div key={index} className="px-2 py-5">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-line" />
                  <div className="mt-3 h-3 w-full animate-pulse rounded bg-line/60" />
                  <div className="mt-2 h-3 w-3/4 animate-pulse rounded bg-line/60" />
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 px-2 py-8 text-center"
            >
              <Icon name="clock" size={22} className="text-muted" />
              <p className="text-[13px] text-muted">{errorMessage}</p>
            </div>
          ) : items.length === 0 ? (
            <div
              role="status"
              className="flex flex-col items-center gap-3 px-2 py-8 text-center"
            >
              <Icon name="question" size={22} className="text-muted" />
              <p className="text-[13px] text-muted">
                Belum ada FAQ yang tersedia.
              </p>
            </div>
          ) : (
            items.map((item, index) => {
              const isOpen = openId === item.id;

              return (
                <ScrollReveal
                  key={item.id}
                  direction="up"
                  delayMs={Math.min(index * 60, 300)}
                >
                  <div className="border-b border-line transition-colors duration-200 hover:bg-brand-50/40">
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
                        className="group flex w-full items-start justify-between gap-6 px-2 py-5 text-left text-[13px] leading-snug font-medium text-ink transition-colors duration-200 hover:text-brand-600 sm:text-[14px]"
                      >
                        {item.question}
                        <span
                          className={[
                            "mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-105",
                            isOpen
                              ? "border-brand-500 bg-brand-500 text-white shadow-sm"
                              : "border-line bg-white text-muted group-hover:border-brand-400 group-hover:text-brand-600",
                          ].join(" ")}
                          aria-hidden="true"
                        >
                          <span
                            className={[
                              "inline-flex transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
                              isOpen ? "rotate-45" : "rotate-0",
                            ].join(" ")}
                          >
                            <Icon name="plus" size={14} />
                          </span>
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
                        <p className="max-w-2xl px-2 pb-5 text-[12px] leading-relaxed text-muted">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
