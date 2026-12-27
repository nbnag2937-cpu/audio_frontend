"use client";

import { useState } from "react";
import {
  blockCommenterAction,
  deleteCommentAction,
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
            {c.isReply && (
              <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">
                Trả lời
              </span>
            )}
            <span className="text-xs text-zinc-500">#{c.commenterId}</span>
            <span className="text-xs text-zinc-500">
              {new Date(c.createdAt).toLocaleString("vi-VN")}
            </span>
          </div>
          <p className="mb-1 text-xs text-zinc-400">Truyện: {c.audioTitle}</p>
          <p className="mb-3 whitespace-pre-wrap break-words text-sm text-zinc-200">
            {c.content}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => remove(c.id)}
              className="cursor-pointer rounded border border-zinc-700 px-3 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
            >
              Xóa
            </button>
            <button
              type="button"
              onClick={() => block(c)}
              className="cursor-pointer rounded border border-red-800 px-3 py-1 text-xs text-red-400 hover:bg-red-950"
            >
              Chặn người này
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
