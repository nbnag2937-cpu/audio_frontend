"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

interface PublicComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  parentId: string | null;
  isAdmin?: boolean;
}

function timeAgo(iso: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "vừa xong";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
  return `${Math.floor(seconds / 86400)} ngày trước`;
}

export default function CommentSection({ audioId }: { audioId: string }) {
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState(""); // honeypot: nguoi that khong thay
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState<PublicComment | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/public/audios/${audioId}/comments`,
        { cache: "no-store" },
      );
      const json = await res.json();
      if (json.success) setComments(json.data);
    } catch {
      /* bo qua, hien danh sach rong */
    }
  }, [audioId]);

  useEffect(() => {
    setName(window.localStorage.getItem("comment_name") ?? "");
    void load();
  }, [load]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      // Goi thang tu trinh duyet de backend thay dung IP cua nguoi dung
      const res = await fetch(
        `${API_BASE_URL}/api/public/audios/${audioId}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            content,
            website,
            parentId: replyTo?.id,
          }),
        },
      );
      const json = await res.json();
      if (!json.success) {
        setError(json.message ?? "Không gửi được bình luận");
      } else {
        window.localStorage.setItem("comment_name", name.trim());
        setContent("");
        setReplyTo(null);
        await load();
      }
    } catch {
      setError("Không kết nối được máy chủ, thử lại sau");
    } finally {
      setBusy(false);
    }
  }

  const roots = comments.filter((c) => !c.parentId);
  const repliesOf = new Map<string, PublicComment[]>();
  for (const c of [...comments].reverse()) {
    if (!c.parentId) continue;
    repliesOf.set(c.parentId, [...(repliesOf.get(c.parentId) ?? []), c]);
  }

  function renderItem(c: PublicComment) {
    return (
      <div className="flex gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D6336C]/12 text-sm font-bold text-[#D6336C]">
          {c.authorName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm">
            <span className="font-semibold text-black">{c.authorName}</span>{" "}
            {c.isAdmin && (
              <span className="rounded bg-[#D6336C] px-1.5 py-0.5 text-[10px] font-bold text-white">
                Admin
              </span>
            )}{" "}
            <span className="text-xs text-black/40">{timeAgo(c.createdAt)}</span>
          </p>
          <p className="whitespace-pre-wrap break-words text-sm text-black/80">
            {c.content}
          </p>
          <button
            type="button"
            onClick={() => {
              setReplyTo(c);
              document
                .getElementById("comment-form")
                ?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
            className="mt-1 cursor-pointer text-xs font-semibold text-[#D6336C] hover:underline"
          >
            Trả lời
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="mt-6 rounded-2xl border border-[#F1D6E0] bg-white/70 p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-black">
        Bình luận ({comments.length})
      </h2>

      <form
        id="comment-form"
        onSubmit={handleSubmit}
        className="mb-6 space-y-3"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          required
          placeholder="Tên của bạn"
          className="w-full rounded-lg border border-[#F1D6E0] bg-white px-3 py-2 text-sm text-black outline-none focus:border-[#D6336C] sm:w-64"
        />
        {/* Truong an chong bot */}
        <input
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        {replyTo && (
          <p className="flex items-center gap-2 text-sm text-black/70">
            Đang trả lời <b>{replyTo.authorName}</b>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="cursor-pointer text-xs text-[#D6336C] underline"
            >
              Hủy
            </button>
          </p>
        )}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={500}
          required
          rows={3}
          placeholder={replyTo ? "Viết câu trả lời..." : "Viết bình luận..."}
          className="w-full rounded-lg border border-[#F1D6E0] bg-white px-3 py-2 text-sm text-black outline-none focus:border-[#D6336C]"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={busy}
            className="cursor-pointer rounded-lg bg-[#D6336C] px-5 py-2 text-sm font-semibold text-white hover:bg-[#AD1457] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Đang gửi..." : replyTo ? "Gửi trả lời" : "Gửi bình luận"}
          </button>
          <span className="text-xs text-black/40">{content.length}/500</span>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </form>

      {roots.length === 0 ? (
        <p className="text-sm text-black/50">
          Chưa có bình luận nào, hãy là người đầu tiên.
        </p>
      ) : (
        <ul className="space-y-5">
          {roots.map((c) => (
            <li key={c.id}>
              {renderItem(c)}
              {(repliesOf.get(c.id) ?? []).length > 0 && (
                <ul className="mt-3 space-y-3 border-l-2 border-[#F1D6E0] pl-4 sm:ml-12">
                  {(repliesOf.get(c.id) ?? []).map((r) => (
                    <li key={r.id}>{renderItem(r)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
