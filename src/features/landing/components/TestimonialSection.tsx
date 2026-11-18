import { TESTIMONIALS } from '@/features/landing/data/testimonials'
import { Icon } from '@/features/landing/components/shared/Icon'
import { SectionHeading } from '@/features/landing/components/shared/SectionHeading'

export function TestimonialSection() {
  return (
    <section id="testimoni" className="scroll-mt-24 py-16 sm:py-20">
      <div className="container-x">
        <SectionHeading
          title="Cerita dari Mereka yang Sudah Berbagi"
          description="Bukan hanya tentang jumlah donasi, tetapi tentang pengalaman orang-orang yang memilih untuk ikut membantu melalui Dondu."
          align="center"
          italicDescription
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.id}
              className="flex h-full flex-col rounded-xl border border-brand-500/45 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-500 hover:shadow-card"
            >
              <Icon name="quote" size={22} className="text-brand-500" />

              <blockquote className="mt-2 flex-1 text-[11.5px] leading-relaxed text-ink/75">
                “{testimonial.quote}”
              </blockquote>

              <figcaption className="mt-4 flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-full bg-brand-100 text-[11px] font-semibold text-brand-700">
                  {testimonial.initials}
                </span>
                <span className="text-[11px] leading-tight">
                  <strong className="block font-semibold text-ink">{testimonial.name}</strong>
                  <span className="text-muted">{testimonial.city}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
