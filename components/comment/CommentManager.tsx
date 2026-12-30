"use client";

import { useState } from "react";
import {
  blockCommenterAction,
  deleteCommentAction,
  listAdminCommentsAction,
  replyAsAdminAction,
  type AdminComment,
} from "@/actions/comment.actions";

export default function CommentManager({
  scope,
  initial,
}: {
  scope: "admin" | "super";
  initial: AdminComment[];
}) {
  const [items, setItems] = useState(initial);
  const [message, setMessage] = useState("");
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  async function sendReply(id: string) {
    if (!replyText.trim()) return;
    setSending(true);
    const result = await replyAsAdminAction(scope, id, replyText.trim());
    if (result.error) {
      setSending(false);
      return setMessage(result.error);
    }
    const fresh = await listAdminCommentsAction(scope);
    setSending(false);
    if (fresh.data) setItems(fresh.data);
    setReplyingId(null);
    setReplyText("");
    setMessage("Đã gửi câu trả lời với nhãn Admin");
  }

  async function remove(id: string) {
    if (!window.confirm("Xóa bình luận này (kèm các câu trả lời của nó)?")) return;
    const result = await deleteCommentAction(scope, id);
    if (result.error) return setMessage(result.error);
    setItems((list) => list.filter((c) => c.id !== id));
    setMessage("");
  }

  async function block(comment: AdminComment) {
    if (
      !window.confirm(
        `Chặn "${comment.authorName}" và xóa mọi bình luận của người này trong truyện của bạn?`,
      )
    )
      return;
    const result = await blockCommenterAction(scope, comment.id);
    if (result.error) return setMessage(result.error);
    setItems((list) =>
      list.filter((c) => c.commenterId !== comment.commenterId),
    );
    setMessage("Đã chặn người này");
  }

  if (items.length === 0) {
    return <p className="text-sm text-zinc-400">Chưa có bình luận nào.</p>;
  }

  return (
    <div className="space-y-3">
      {message && <p className="text-sm text-zinc-300">{message}</p>}
      {items.map((c) => (
        <div
          key={c.id}
          className="rounded-lg border border-zinc-800 bg-zinc-900 p-4"
        >
          <div className="mb-1 flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-white">{c.authorName}</span>
            {c.isAdmin && (
              <span className="rounded bg-[#B8F23A] px-1.5 py-0.5 text-xs font-bold text-black">
                Admin
              </span>
            )}
            {c.isReply && (
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">
                Trả lời
              </span>
            )}
            {!c.isAdmin && (
              <span className="text-xs text-zinc-500">#{c.commenterId}</span>
            )}
            <span className="text-xs text-zinc-500">
              {new Date(c.createdAt).toLocaleString("vi-VN")}
            </span>
          </div>
          <p className="mb-1 text-xs text-zinc-400">Truyện: {c.audioTitle}</p>
          <p className="mb-3 whitespace-pre-wrap break-words text-sm text-zinc-200">
            {c.content}
          </p>
          {replyingId === c.id && (
            <div className="mb-3 space-y-2">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                maxLength={1000}
                rows={3}
                autoFocus
                placeholder="Viết câu trả lời (hiện với nhãn Admin)..."
                className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#B8F23A]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => sendReply(c.id)}
                  className="cursor-pointer rounded bg-[#B8F23A] px-3 py-1 text-xs font-semibold text-black disabled:opacity-60"
                >
                  {sending ? "Đang gửi..." : "Gửi trả lời"}
                </button>
                <button
                  type="button"
                  onClick={() => setReplyingId(null)}
                  className="cursor-pointer rounded border border-zinc-700 px-3 py-1 text-xs text-zinc-300"
                >
                  Hủy
                </button>
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setReplyingId(c.id);
                setReplyText("");
              }}
              className="cursor-pointer rounded border border-[#B8F23A]/50 px-3 py-1 text-xs text-[#B8F23A] hover:bg-zinc-800"
            >
              Trả lời
            </button>
            <button
              type="button"
              onClick={() => remove(c.id)}
              className="cursor-pointer rounded border border-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
            >
              Xóa
            </button>
            {!c.isAdmin && (
            <button
              type="button"
              onClick={() => block(c)}
              className="cursor-pointer rounded border border-red-800 px-3 py-1 text-xs text-red-400 hover:bg-red-950"
            >
              Chặn người này
            </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
