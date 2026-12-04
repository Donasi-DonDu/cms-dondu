import type { ReactNode } from 'react'

interface SectionHeadingProps {
  title: ReactNode
  description?: string
  align?: 'left' | 'center' | 'right'
  className?: string
  titleClassName?: string
  /** Deskripsi ditampilkan miring seperti pada desain. */
  italicDescription?: boolean
}

export function SectionHeading({
  title,
  description,
  align = 'left',
  className = '',
  titleClassName = '',
  italicDescription = false,
}: SectionHeadingProps) {
  const alignment =
    align === 'center'
      ? 'text-center mx-auto'
      : align === 'right'
        ? 'text-left sm:ml-auto sm:text-right'
        : 'text-left'

  return (
    <div className={['max-w-3xl', alignment, className].filter(Boolean).join(' ')}>
      <h2
        className={[
          'text-[24px] leading-tight font-semibold text-brand-500 sm:text-[28px] lg:text-[32px]',
          titleClassName,
        ].join(' ')}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={[
            'mt-2.5 text-[12.5px] leading-relaxed text-muted sm:text-[13px]',
            italicDescription ? 'italic' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
