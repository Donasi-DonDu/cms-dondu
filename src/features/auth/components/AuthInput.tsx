import {
  useId,
  useState,
  type InputHTMLAttributes,
} from "react";

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

/**
 * Input form auth.
 *
 * Tampilan mengikuti desain Dondu 1: label kecil abu tua (bukan kapital),
 * kotak input 42px dengan border abu, dan tombol mata di sisi kanan untuk
 * field password.
 */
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
        className="mb-[5px] block text-[clamp(12px,0.7vw,13px)] font-medium text-[#3d3d3d]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={inputId}
          type={actualType}
          aria-invalid={error ? true : undefined}
          className={[
            "h-[clamp(38px,2.2vw,42px)] w-full rounded-[10px] border bg-white px-[clamp(11px,0.75vw,14px)] text-[clamp(12.5px,0.7vw,13px)] text-[#171717] outline-none transition",
            "placeholder:text-[#b8b8b8]",
            "focus:border-[#06865d] focus:ring-2 focus:ring-[#06865d]/10",
            error ? "border-red-500" : "border-[#bdbdbd]",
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
            className="absolute right-[12px] top-1/2 -translate-y-1/2 text-[#8a8a8a] transition hover:text-[#06865d]"
          >
            {isVisible ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
                <path d="m3 3 18 18" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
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
