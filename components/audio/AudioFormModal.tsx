"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { listSeriesAction } from "@/actions/catalog.actions";
import { SeriesItem } from "@/types/catalog";
import { AudioItem } from "@/types/audio";
import Modal from "@/components/ui/Modal";
import Textarea from "@/components/ui/Textarea";
import Input from "../ui/Input copy";
import Button from "../ui/Button copy";
import { uploadAdImageAction } from "@/actions/ad-image.actions";

interface AudioFormModalProps {
  open: boolean;
  audio: AudioItem | null;
  createAction: (formData: FormData) => Promise<AudioItem>;
  updateAction: (
    id: string,
    payload: {
      title?: string;
      description?: string;
      adLinkUrl?: string;
      adImageUrl?: string;
      seriesId?: string;
    },
  ) => Promise<AudioItem>;
  onClose: () => void;
  onSaved: () => void;
}

export default function AudioFormModal(props: AudioFormModalProps) {
  if (!props.open) return null;
  return <AudioFormModalContent key={props.audio?.id ?? "create"} {...props} />;
}

function AudioFormModalContent({
  open,
  audio,
  createAction,
  updateAction,
  onClose,
  onSaved,
}: AudioFormModalProps) {
  const isEdit = audio !== null;
  // Tao moi: khong nhap title, BE se tu sinh "Audio N". Chi giu state cho che do sua.
  const [title, setTitle] = useState(audio?.title ?? "");
  const [description, setDescription] = useState(audio?.description ?? "");
  const [adLinkUrl, setAdLinkUrl] = useState(audio?.adLinkUrl ?? "");
  const [adImageUrl, setAdImageUrl] = useState(audio?.adImageUrl ?? "");
  const scope = usePathname().startsWith("/super-admin") ? "super" : "admin";
  const [seriesId, setSeriesId] = useState(audio?.seriesId ?? "");
  const [seriesList, setSeriesList] = useState<SeriesItem[]>([]);
  useEffect(() => {
    listSeriesAction(scope).then((result) => setSeriesList(result.data ?? []));
  }, [scope]);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleImage(image: File | undefined) {
    if (!image) return;
    setError(null);
    if (image.size > 5 * 1024 * 1024) {
      setError("Ảnh tối đa 5MB");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("image", image);
      const result = await uploadAdImageAction(formData);
      if (result.url) setAdImageUrl(result.url);
      else setError(result.error ?? "Không tải được ảnh");
    } catch {
      setError("Không tải được ảnh, hãy tải lại trang rồi thử lại");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (isEdit && audio) {
        await updateAction(audio.id, {
          title,
          description,
          adLinkUrl,
          adImageUrl,
          seriesId,
        });
      } else {
        if (!file) {
          setError("Vui lòng chọn file audio");
          setSaving(false);
          return;
        }
        const formData = new FormData();
        formData.set("audioFile", file);
        formData.set("description", description);
        if (adLinkUrl) {
          formData.set("adLinkUrl", adLinkUrl);
        }
        if (adImageUrl) {
          formData.set("adImageUrl", adImageUrl);
        }
        if (seriesId) {
          formData.set("seriesId", seriesId);
        }
        // Chi gui ten khi da chon seri va co nhap, con lai BE tu sinh "Audio N"
        if (seriesId && title.trim()) {
          formData.set("title", title.trim());
        }
        await createAction(formData);
      }
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Có lỗi xảy ra, thử lại sau",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? "Chỉnh sửa audio" : "Tạo audio mới"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isEdit && (
          <div>
            <label className="mb-1 block text-sm text-zinc-400">Tiêu đề</label>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm text-zinc-400">
            Seri truyện
          </label>
          <select
            value={seriesId}
            onChange={(event) => setSeriesId(event.target.value)}
            className="w-full rounded-lg border border-[#24443a] bg-[#0c1e19] px-3 py-2 text-sm text-white"
          >
            <option value="">Không thuộc seri nào</option>
            {seriesList.map((item) => (
              <option key={item.id} value={item.id}>
                {item.categoryName} / {item.name}
              </option>
            ))}
          </select>
        </div>
        {!isEdit && seriesId && (
          <div>
            <label className="mb-1 block text-sm text-zinc-400">
              Tên truyện
            </label>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={255}
              placeholder="Để trống sẽ tự đặt tên như cũ"
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm text-zinc-400">Mô tả</label>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-zinc-400">
            Link quảng cáo mở khóa (Shopee, ...)
          </label>
          <Input
            type="url"
            value={adLinkUrl}
            onChange={(event) => setAdLinkUrl(event.target.value)}
            placeholder="https://s.shopee.vn/xxxxxxxx"
          />
          <p className="mt-1 text-xs text-zinc-500">
            Để trống sẽ dùng link Shopee mặc định của tài khoản đăng truyện.
          </p>
        </div>
        <div>
          <label className="mb-1 block text-sm text-zinc-400">
            Ảnh sản phẩm
          </label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => handleImage(event.target.files?.[0])}
            disabled={uploading}
            className="w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#06140f]"
          />
          {uploading && (
            <p className="mt-1 text-xs text-zinc-400">Đang tải ảnh lên...</p>
          )}
          {adImageUrl && (
            <div className="mt-2 flex items-end gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={adImageUrl}
                alt="Ảnh sản phẩm"
                className="h-24 rounded-lg object-contain"
              />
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
        {!isEdit && (
          <div>
            <label className="mb-1 block text-sm text-zinc-400">
              File audio
            </label>
            <input
              type="file"
              accept="audio/*"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="w-full text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-500 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#06140f]"
              required
            />
          </div>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" disabled={saving || uploading}>
            {saving ? "Đang lưu..." : "Lưu"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
