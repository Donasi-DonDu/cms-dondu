import { useState } from 'react'
import { FAQ_ITEMS } from '@/features/landing/data/faq'
import { Icon } from '@/features/landing/components/shared/Icon'

export function FAQSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null)

  const toggle = (id: string) => {
    setOpenId((current) => (current === id ? null : id))
  }

  return (
    <section id="faq" className="scroll-mt-24 border-t border-line/70 py-16 sm:py-20">
      <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="text-[22px] leading-tight font-semibold text-brand-700 sm:text-[26px]">
            Masih Punya Pertanyaan?
          </h2>
          <p className="mt-3 max-w-xs text-[11.5px] leading-relaxed text-ink/70 italic">
            Temukan jawaban dari beberapa pertanyaan yang paling sering ditanyakan seputar donasi
            di Dondu.
          </p>
        </div>

        <div className="border-t border-line">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id

            return (
              <div key={item.id} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${item.id}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => toggle(item.id)}
                    className="flex w-full items-start justify-between gap-6 py-4 text-left text-[12.5px] leading-snug font-medium text-ink transition hover:text-brand-600 sm:text-[13px]"
                  >
                    {item.question}
                    <span
                      className={[
                        'mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border transition',
                        isOpen
                          ? 'border-brand-500 bg-brand-500 text-white'
                          : 'border-line bg-white text-muted',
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
                  hidden={!isOpen}
                  className="pb-5"
                >
                  <p className="max-w-2xl text-[11.5px] leading-relaxed text-muted">{item.answer}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
