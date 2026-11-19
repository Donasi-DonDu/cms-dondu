import {
  useId,
  useState,
  type InputHTMLAttributes,
} from "react";

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function AuthInput({
  label,
  error,
  id,
  type = "text",
  ...inputProps
}: AuthInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === "password";
  const actualType = isPassword && isVisible ? "text" : type;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-muted"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={inputId}
          type={actualType}
          aria-invalid={error ? true : undefined}
          className={[
            "h-11 w-full rounded-[10px] border bg-white px-3.5 text-sm text-ink outline-none transition",
            "placeholder:text-muted/70",
            "focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15",
            error ? "border-red-500" : "border-line",
            isPassword ? "pr-11" : "",
          ].join(" ")}
          {...inputProps}
        />

        {isPassword ? (
          <button
            type="button"
            onClick={() => setIsVisible((previous) => !previous)}
            aria-label={
              isVisible ? "Sembunyikan password" : "Tampilkan password"
            }
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-brand-600"
          >
            {isVisible ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                <path d="M9.9 5.2A11 11 0 0112 5c5 0 9 7 9 7a15 15 0 01-3.2 3.8" />
                <path d="M6.6 6.6C4.2 8.2 3 12 3 12s4 7 9 7a10 10 0 004-.9" />
              </svg>
            )}
          </button>
        ) : null}
      </div>

      {error ? (
        <p className="mt-1.5 text-xs text-red-500" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
