import { useState } from 'react'
import { FAQ_ITEMS } from '@/features/landing/data/faq'
import { Blob } from '@/features/landing/components/shared/Blob'
import { Icon } from '@/features/landing/components/shared/Icon'
import { ScrollReveal } from '@/components/ui/ScrollReveal'

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null)

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id))
  }

  return (
    <section id="faq" className="relative scroll-mt-24 py-16 sm:py-20">
      <Blob tone="soft" edge="right" className="right-[-10rem] bottom-[-10rem] size-[38rem]" />
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <ScrollReveal direction="left">
          <div>
            <h2 className="text-[22px] leading-tight font-semibold text-brand-700 sm:text-[26px]">
              Masih Punya Pertanyaan?
            </h2>
            <p className="mt-3 max-w-xs text-[11.5px] leading-relaxed text-ink/70 italic">
              Temukan jawaban dari beberapa pertanyaan yang paling sering ditanyakan seputar donasi
              di Dondu.
            </p>
          </div>
        </ScrollReveal>

        <div className="border-t border-line">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openId === item.id

            return (
              <ScrollReveal key={item.id} direction="up" delayMs={index * 55}>
                <div className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      id={`faq-button-${item.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => toggle(item.id)}
                      className="flex w-full cursor-pointer items-start justify-between gap-6 py-4 text-left text-[12.5px] leading-snug font-medium text-ink transition hover:text-brand-600 sm:text-[13px]"
                    >
                      {item.question}
                      <span
                        className={[
                          'mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border transition-all duration-300 ease-out',
                          isOpen
                            ? 'rotate-180 border-brand-500 bg-brand-500 text-white'
                            : 'rotate-0 border-line bg-white text-muted',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        <Icon name={isOpen ? 'minus' : 'plus'} size={14} />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-button-${item.id}`}
                    inert={!isOpen}
                    className={[
                      'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                    ].join(' ')}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-5 text-[11.5px] leading-relaxed text-muted">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
