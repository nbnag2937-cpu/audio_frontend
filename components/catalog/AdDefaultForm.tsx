"use client";

import { FormEvent, useState } from "react";
import { saveAdDefaultAction, type AdDefault } from "@/actions/ad-default.actions";
import { uploadAdImageAction } from "@/actions/ad-image.actions";
import Button from "../ui/Button copy";

export default function AdDefaultForm({
  scope,
  initial,
}: {
  scope: "admin" | "super";
  initial: AdDefault;
}) {
  const [adLinkUrl, setAdLinkUrl] = useState(initial.adLinkUrl);
  const [adImageUrl, setAdImageUrl] = useState(initial.adImageUrl);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();

  async function handleImage(image: File | undefined) {
    if (!image) return;
    setMessage(undefined);
    if (image.size > 5 * 1024 * 1024) {
      return setMessage({ ok: false, text: "Ảnh tối đa 5MB" });
    }
    setBusy(true);
    const formData = new FormData();
    formData.set("image", image);
    const result = await uploadAdImageAction(formData);
    setBusy(false);
    if (result.url) setAdImageUrl(result.url);
    else setMessage({ ok: false, text: result.error ?? "Không tải được ảnh" });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await saveAdDefaultAction(scope, { adLinkUrl, adImageUrl });
    setBusy(false);
    setMessage(
      result.error
        ? { ok: false, text: result.error }
        : { ok: true, text: "Đã lưu" },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
      <p className="text-sm text-zinc-400">
        Dùng cho mọi truyện của bạn chưa gắn link riêng. Truyện đã có link riêng
        giữ nguyên, muốn dùng link mặc định thì xóa trống ô link của truyện đó.
      </p>
      <div>
        <label className="mb-1 block text-sm text-zinc-400">
          Link Shopee mặc định
        </label>
        <input
          type="url"
          value={adLinkUrl}
          onChange={(event) => setAdLinkUrl(event.target.value)}
          placeholder="https://s.shopee.vn/xxxxxxxx"
          className="w-full rounded-lg border border-[#24443a] bg-[#0c1e19] px-3 py-2 text-sm text-white"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm text-zinc-400">
          Ảnh sản phẩm mặc định
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          onChange={(event) => handleImage(event.target.files?.[0])}
          className="w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#06140f]"
        />
        {adImageUrl && (
          <div className="mt-2 flex items-end gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={adImageUrl} alt="Ảnh mặc định" className="h-32 rounded-lg" />
            <button
              type="button"
              onClick={() => setAdImageUrl("")}
              className="cursor-pointer text-xs text-red-400 hover:underline"
            >
              Xóa ảnh
            </button>
          </div>
        )}
      </div>
      {message && (
        <p className={`text-sm ${message.ok ? "text-emerald-400" : "text-red-400"}`}>
          {message.text}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? "Đang xử lý..." : "Lưu"}
      </Button>
    </form>
  );
}
