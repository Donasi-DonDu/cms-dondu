interface DetailSectionTitleProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function DetailSectionTitle({
  title,
  subtitle,
  className = "mb-3",
}: DetailSectionTitleProps) {
  return (
    <div className={className}>
      <h2 className="text-[15px] leading-snug font-semibold text-ink sm:text-[16px]">
        {title}
      </h2>

      {subtitle ? (
        <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted italic sm:text-[12px]">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
