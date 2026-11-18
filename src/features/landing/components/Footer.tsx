import {
  CONTACT,
  FOOTER_COLUMNS,
  FOOTER_DESCRIPTION,
  SOCIAL_LINKS,
} from '@/features/landing/data/site'
import { Icon } from '@/features/landing/components/shared/Icon'
import { Logo } from '@/features/landing/components/shared/Logo'

export function Footer() {
  return (
    <footer id="footer" className="border-t border-line bg-white">
      <div className="container-x grid gap-10 py-12 sm:py-14 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-8">
        <div className="max-w-md">
          <Logo size="lg" withTagline />

          <p className="mt-4 text-[11.5px] leading-relaxed text-ink/70">{FOOTER_DESCRIPTION}</p>

          <ul className="mt-5 flex gap-2.5">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Dondu di ${social.label}`}
                  className="grid size-9 place-items-center rounded-full border border-line text-ink/60 transition hover:border-brand-300 hover:text-brand-600"
                >
                  <Icon name={social.icon} size={16} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-[10px] font-medium tracking-[0.18em] text-brand-700 uppercase">
              {column.title}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={`${column.title}-${link.label}`}>
                  <a
                    href={link.href}
                    className="text-[11.5px] text-ink/70 transition hover:text-brand-600"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="container-x">
        <div className="flex flex-col gap-3 border-t border-line py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-[10.5px] text-muted">
            <span
              className="grid size-3.5 place-items-center rounded-full border border-muted/60 text-[7px]"
              aria-hidden="true"
            >
              ©
            </span>
            2026 Dondu. Seluruh hak dilindungi undang-undang.
          </p>

          <div className="flex items-center gap-4">
            <a
              href={`mailto:${CONTACT.email}`}
              className="text-[10.5px] text-muted transition hover:text-brand-600"
            >
              {CONTACT.email}
            </a>
            <Icon name="leaf" size={18} className="text-brand-500" />
          </div>
        </div>
      </div>
    </footer>
  )
}
