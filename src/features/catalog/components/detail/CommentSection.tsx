import { useState, type FormEvent } from "react";
import { Icon } from "@/shared/components/ui/Icon";
import { STORAGE_KEYS } from "@/shared/constants/storage";
import { LoginRequiredModal } from "@/features/auth/components/LoginRequiredModal";

export function CommentSection() {
  const [value, setValue] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const [isLoginRequiredOpen, setIsLoginRequiredOpen] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = value.trim();
    if (!text) return;

    // Komentar hanya untuk pengguna yang sudah masuk ke akun DonDu.
    if (!localStorage.getItem(STORAGE_KEYS.token)) {
      setIsLoginRequiredOpen(true);
      return;
    }

    setComments((current) => [...current, text]);
    setValue("");
  };

  return (
    <section>
      <h2 className="mb-3 text-[14px] font-semibold text-ink">
        Komentar ({comments.length})
      </h2>

      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-soft text-muted">
          <Icon name="user-round" size={18} />
        </span>

        <div className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-brand-300 bg-white px-4">
          <input
            type="text"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Tulis Dukunganmu disini"
            aria-label="Tulis komentar"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] text-ink outline-none placeholder:text-muted"
          />

          <button
            type="submit"
            aria-label="Kirim komentar"
            className="ml-2 grid size-8 shrink-0 place-items-center rounded-full text-brand-500 transition hover:text-brand-600"
          >
            <Icon name="send" size={16} />
          </button>
        </div>
      </form>

      <div className="mt-3 min-h-[220px] rounded-xl border border-line bg-white p-4">
        {comments.length > 0 ? (
          <ul className="grid gap-3">
            {comments.map((item, index) => (
              <li key={`${item}-${index}`} className="flex items-start gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-500">
                  <Icon name="user-round" size={13} />
                </span>
                <p className="pt-1 text-[12px] leading-relaxed text-muted">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[12px] leading-relaxed text-muted">
            Belum ada komentar. Jadilah yang pertama memberikan dukungan.
          </p>
        )}
      </div>

      <LoginRequiredModal
        isOpen={isLoginRequiredOpen}
        onClose={() => setIsLoginRequiredOpen(false)}
      />
    </section>
  );
}
