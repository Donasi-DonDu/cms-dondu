import "@/shared/components/ui/DonduLoadingOverlay.css";

interface DonduLoadingOverlayProps {
  title?: string;
  subtitle?: string;
}

/**
 * Overlay loading DonDu dengan ikon bunga mekar dan progress bar,
 * mengacu pada DonDu_Loading_Flower_Replace_Only.html.
 */
export function DonduLoadingOverlay({
  title = "Memuat Halaman Dondu...",
  subtitle = "Mohon tunggu sebentar.",
}: DonduLoadingOverlayProps) {
  return (
    <div
      className="dondu-loader-backdrop"
      role="status"
      aria-live="polite"
      aria-label={title}
    >
      <div className="dondu-loader-card">
        <div className="dondu-loader-flower-wrap">
          <div className="dondu-loader-flower">
            <svg
              width="987"
              height="977"
              viewBox="0 0 987 977"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <g clipPath="url(#react_loader_clip0)">
                <path
                  d="M38.7296 341C11.4561 341 -6.72629 368.273 2.36488 413.727C20.5472 541 93.2766 677.364 220.553 759.182C293.283 804.636 347.83 859.182 356.921 977.364H466.015C456.924 841 393.285 759.182 302.374 695.545C202.371 622.818 129.641 513.727 102.368 395.545C93.2766 350.091 66.0031 341 38.7296 341Z"
                  fill="url(#react_loader_paint0)"
                />
                <path
                  d="M947.848 341C975.121 341 993.304 368.273 984.212 413.727C966.03 541 893.301 677.364 766.024 759.182C693.295 804.636 638.748 859.182 629.657 977.364H520.562C529.654 841 593.292 759.182 684.204 695.545C784.207 622.818 856.936 513.727 884.21 395.545C893.301 350.091 920.574 341 947.848 341Z"
                  fill="url(#react_loader_paint1)"
                />
                <path
                  opacity="0.85"
                  d="M138.733 431.909C166.006 541 247.827 622.818 356.921 677.364C402.377 695.546 429.65 741 438.742 795.546C384.195 750.091 311.465 713.727 247.827 668.273C175.097 613.727 129.642 522.818 138.733 431.909Z"
                  fill="url(#react_loader_paint2)"
                />
                <path
                  opacity="0.85"
                  d="M847.845 431.909C820.571 541 738.751 622.818 629.657 677.364C584.201 695.546 556.927 741 547.836 795.546C602.383 750.091 675.112 713.727 738.751 668.273C811.48 613.727 856.936 522.818 847.845 431.909Z"
                  fill="url(#react_loader_paint3)"
                />
                <path
                  d="M493.465 681.818C493.465 681.818 148 454.545 148 227.273C148 90.9091 257.094 0 375.279 0C443.463 0 475.282 40.9091 493.465 72.7273C511.647 40.9091 543.466 0 611.65 0C729.835 0 838.929 90.9091 838.929 227.273C838.929 454.545 493.465 681.818 493.465 681.818Z"
                  fill="url(#react_loader_paint4)"
                />
              </g>
              <defs>
                <linearGradient
                  id="react_loader_paint0"
                  x1="0"
                  y1="341"
                  x2="0"
                  y2="977.364"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#01563A" />
                  <stop offset="1" stopColor="#06865D" />
                </linearGradient>
                <linearGradient
                  id="react_loader_paint1"
                  x1="520.562"
                  y1="341"
                  x2="520.562"
                  y2="977.364"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#01563A" />
                  <stop offset="1" stopColor="#06865D" />
                </linearGradient>
                <linearGradient
                  id="react_loader_paint2"
                  x1="137.58"
                  y1="431.909"
                  x2="137.58"
                  y2="795.546"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#01563A" />
                  <stop offset="1" stopColor="#06865D" />
                </linearGradient>
                <linearGradient
                  id="react_loader_paint3"
                  x1="547.836"
                  y1="431.909"
                  x2="547.836"
                  y2="795.546"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#01563A" />
                  <stop offset="1" stopColor="#06865D" />
                </linearGradient>
                <radialGradient
                  id="react_loader_paint4"
                  cx="0"
                  cy="0"
                  r="1"
                  gradientUnits="userSpaceOnUse"
                  gradientTransform="translate(493.465 306.818) scale(380.011 375)"
                >
                  <stop stopColor="#01563A" stopOpacity="0.95" />
                  <stop offset="0.75" stopColor="#026E4B" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#1E8262" stopOpacity="0.85" />
                </radialGradient>
                <clipPath id="react_loader_clip0">
                  <rect width="987" height="977" fill="white" />
                </clipPath>
              </defs>
            </svg>
          </div>
        </div>

        <p className="dondu-loader-title">{title}</p>
        <p className="dondu-loader-subtitle">{subtitle}</p>

        <div className="dondu-loader-progress">
          <div className="dondu-loader-progress-bar" />
        </div>
      </div>
    </div>
  );
}
