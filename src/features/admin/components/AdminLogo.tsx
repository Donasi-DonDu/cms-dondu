export function AdminLogo({
  compact = false,
  onDark = false,
}: {
  compact?: boolean
  onDark?: boolean
}) {
  if (onDark && !compact) {
    return (
      <span className="inline-flex items-center select-none">
        <img
          src="/images/dondu-logo-white.png"
          alt="DonDu — Donasi Lebih Mudah, Kebaikan Lebih Luas"
          className="h-10 w-auto max-w-[150px] object-contain"
        />
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
          onDark ? 'bg-white text-[#083D2C]' : 'bg-[#06865D] text-white'
        }`}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 987 977"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M38.7296 341C11.4561 341 -6.72629 368.273 2.36488 413.727C20.5472 541 93.2766 677.364 220.553 759.182C293.283 804.636 347.83 859.182 356.921 977.364H466.015C456.924 841 393.285 759.182 302.374 695.545C202.371 622.818 129.641 513.727 102.368 395.545C93.2766 350.091 66.0031 341 38.7296 341Z"
            fill="currentColor"
          />
          <path
            d="M947.848 341C975.121 341 993.304 368.273 984.212 413.727C966.03 541 893.301 677.364 766.024 759.182C693.295 804.636 638.748 859.182 629.657 977.364H520.562C529.654 841 593.292 759.182 684.204 695.545C784.207 622.818 856.936 513.727 884.21 395.545C893.301 350.091 920.574 341 947.848 341Z"
            fill="currentColor"
          />
          <path
            opacity="0.82"
            d="M138.733 431.909C166.006 541 247.827 622.818 356.921 677.364C402.377 695.546 429.65 741 438.742 795.546C384.195 750.091 311.465 713.727 247.827 668.273C175.097 613.727 129.642 522.818 138.733 431.909Z"
            fill="currentColor"
          />
          <path
            opacity="0.82"
            d="M847.845 431.909C820.571 541 738.751 622.818 629.657 677.364C584.201 695.546 556.927 741 547.836 795.546C602.383 750.091 675.112 713.727 738.751 668.273C811.48 613.727 856.936 522.818 847.845 431.909Z"
            fill="currentColor"
          />
          <path
            d="M493.465 681.818C493.465 681.818 148 454.545 148 227.273C148 90.9091 257.094 0 375.279 0C443.463 0 475.282 40.9091 493.465 72.7273C511.647 40.9091 543.466 0 611.65 0C729.835 0 838.929 90.9091 838.929 227.273C838.929 454.545 493.465 681.818 493.465 681.818Z"
            fill="currentColor"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-baseline gap-1.5">
          <span
            className={`text-[16px] font-semibold tracking-tight ${
              onDark ? 'text-white' : 'text-[#000000]'
            }`}
          >
            DonDu
          </span>
          <span
            className={`text-[12px] font-medium ${
              onDark ? 'text-white/75' : 'text-[#616161]'
            }`}
          >
            Admin
          </span>
        </span>
      )}
    </span>
  )
}
