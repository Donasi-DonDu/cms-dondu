import { useState, type FormEvent } from "react";
import { Icon } from "@/shared/components/ui/Icon";
import { LoginRequiredModal } from "@/features/auth/components/LoginRequiredModal";
import {
  deleteComment,
  getComments,
  postComment,
} from "@/features/catalog/api/campaigns";
import { getAuthToken } from "@/shared/lib/api-client";
import { getStoredAuthUser } from "@/shared/lib/auth";

interface CommentSectionProps {
  campaignId: string;
  initialComments: { id: string; userName: string; message: string; createdAt: string }[];
}

interface DisplayComment {
  id: string;
  userName: string;
  message: string;
  createdAt: string;
  userId?: number;
}

// ── Sort descending (terbaru di atas) ──
function sortNewestFirst(list: DisplayComment[]) {
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function CommentSection({ campaignId, initialComments }: CommentSectionProps) {
  const [value, setValue] = useState("");
  const [prevInitialComments, setPrevInitialComments] = useState(initialComments);
  const [comments, setComments] = useState<DisplayComment[]>(() =>
    sortNewestFirst(initialComments.map((comment) => ({ ...comment }))),
  );
  const [isLoginRequiredOpen, setIsLoginRequiredOpen] = useState(false);
  const [loadingComments, setLoadingComments] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [commentError, setCommentError] = useState("");

  // Id pengguna login — dipakai untuk menampilkan tombol hapus komentar sendiri.
  const currentUserId = getStoredAuthUser()?.id;

  if (prevInitialComments !== initialComments) {
    setPrevInitialComments(initialComments);
    setComments(sortNewestFirst(initialComments.map((c) => ({ ...c }))));
  }

  const fetchComments = async () => {
    try {
      setLoadingComments(true);
      const data = await getComments(campaignId);
      setComments(
        sortNewestFirst(
          data.map((c) => ({
            id: String(c.id),
            userName: c.user_name,
            message: c.content,
            createdAt: c.created_at,
            userId: c.user_id,
          })),
        ),
      );
    } catch (e) {
      console.error("Failed to fetch comments", e);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const text = value.trim();
    if (!text) return;

    const token = getAuthToken();
    if (!token) {
      setIsLoginRequiredOpen(true);
      return;
    }

    // ── Optimistic update: tampilkan langsung tanpa menunggu API ──
    const now = new Date().toISOString();
    const tempId = `temp-${Date.now()}`;
    const currentUser = getStoredAuthUser();
    const optimisticComment: DisplayComment = {
      id: tempId,
      userName: currentUser?.name ?? "Anonim",
      message: text,
      createdAt: now,
      userId: currentUser?.id,
    };

    setComments((prev) => sortNewestFirst([...prev, optimisticComment]));
    setValue("");

    try {
      await postComment(campaignId, text, token);
      // Berhasil → refresh dari server agar state sinkron
      fetchComments();
    } catch (e) {
      console.error("Failed to post comment", e);
      // Gagal → kembalikan komentar yang baru ditambahkan
      setComments((prev) => prev.filter((c) => c.id !== tempId));
    }
  };

  const handleDelete = async (comment: DisplayComment) => {
    const token = getAuthToken();
    if (!token || deletingId) return;

    const confirmed = window.confirm(
      "Hapus komentar ini? Tindakan ini tidak bisa dibatalkan.",
    );
    if (!confirmed) return;

    const previous = comments;
    setDeletingId(comment.id);
    setCommentError("");
    // Optimistic hapus dari daftar.
    setComments((prev) => prev.filter((c) => c.id !== comment.id));

    try {
      await deleteComment(comment.id, token);
      // Sinkronkan dengan server.
      await fetchComments();
    } catch (e) {
      console.error("Failed to delete comment", e);
      setComments(previous);
      setCommentError("Komentar gagal dihapus. Coba lagi.");
    } finally {
      setDeletingId(null);
    }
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

      <div className="mt-3 h-[260px] overflow-y-auto rounded-xl border border-line bg-white p-4">
        {loadingComments ? (
          <p className="text-[12px] text-muted">Memuat komentar…</p>
        ) : comments.length > 0 ? (
          <ul className="grid gap-3">
            {comments.map((item) => {
              const isOwner =
                currentUserId !== undefined && item.userId === currentUserId;

              return (
                <li key={item.id} className="flex items-start gap-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-500">
                    <Icon name="user-round" size={13} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[11px] font-medium text-ink">
                        {item.userName}
                      </p>

                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(item)}
                          disabled={deletingId === item.id}
                          aria-label={`Hapus komentar ${item.userName}`}
                          className="shrink-0 cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deletingId === item.id ? "Menghapus…" : "Hapus"}
                        </button>
                      )}
                    </div>
                    <p className="pt-0.5 text-[12px] leading-relaxed text-muted">
                      {item.message}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-[12px] leading-relaxed text-muted">
            Belum ada komentar. Jadilah yang pertama memberikan dukungan.
          </p>
        )}
      </div>

      {commentError && (
        <p role="alert" className="mt-2 text-[12px] text-red-600">
          {commentError}
        </p>
      )}

      <LoginRequiredModal
        isOpen={isLoginRequiredOpen}
        onClose={() => setIsLoginRequiredOpen(false)}
      />
    </section>
  );
}
