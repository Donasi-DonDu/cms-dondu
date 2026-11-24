import type { ButtonHTMLAttributes } from "react";

export function GoogleIcon({
  className = "h-[18px] w-[18px] shrink-0",
}: {
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AuthDivider({ text = "ATAU" }: { text?: string }) {
  return (
    <div className="my-[clamp(12px,1.4vh,18px)] flex items-center gap-3">
      <div className="h-[1px] flex-1 bg-[#e0e0e0]" />
      <span className="text-[clamp(10.5px,0.6vw,11.5px)] font-medium text-[#8a8a8a]">
        {text}
      </span>
      <div className="h-[1px] flex-1 bg-[#e0e0e0]" />
    </div>
  );
}

interface GoogleAuthButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
}

export function GoogleAuthButton({
  label = "Masuk dengan Google",
  className = "",
  onClick,
  ...props
}: GoogleAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[clamp(38px,2.3vw,45px)] w-full items-center justify-center gap-2.5 rounded-[9px] border border-[#bdbdbd] bg-white text-[clamp(12.5px,0.7vw,13px)] font-medium text-[#222] transition duration-200 hover:bg-[#f9f9f9] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      <GoogleIcon />
      <span>{label}</span>
    </button>
  );
}
