"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteSeriesAction,
  saveSeriesAction,
  type Scope,
} from "@/actions/catalog.actions";
import { Category, SeriesItem } from "@/types/catalog";
import Button from "../ui/Button copy";

export default function SeriesManager({
  scope,
  categories,
  series,
}: {
  scope: Scope;
  categories: Category[];
  series: SeriesItem[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function reset() {
    setEditingId(null);
    setName("");
  }

  async function run(action: Promise<{ error?: string }>) {
    setSaving(true);
    setError(null);
    const result = await action;
    setSaving(false);
    if (result.error) return setError(result.error);
    reset();
    router.refresh();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void run(saveSeriesAction(scope, editingId, { name, categoryId }));
  }

  return (
    <div className="max-w-3xl space-y-4">
      {categories.length === 0 && (
        <p className="text-sm text-amber-400">
          Chưa có danh mục. Super admin cần tạo danh mục trước.
        </p>
      )}
      <form onSubmit={handleSubmit} className="flex flex-wrap gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tên seri truyện"
          maxLength={200}
          required
          className="min-w-60 flex-1 rounded-lg border border-[#24443a] bg-[#0c1e19] px-3 py-2 text-sm text-white"
        />
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          required
          className="rounded-lg border border-[#24443a] bg-[#0c1e19] px-3 py-2 text-sm text-white max-w-56"
        >
          <option value="">Chọn danh mục</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <Button type="submit" disabled={saving}>
          {editingId ? "Lưu seri" : "Thêm seri"}
        </Button>
        {editingId && (
          <Button type="button" variant="secondary" onClick={reset}>
            Hủy
          </Button>
        )}
      </form>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {series.length === 0 && (
        <p className="text-sm text-zinc-400">Chưa có seri nào.</p>
      )}
      <ul className="space-y-2">
        {series.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#1c3931] p-3"
          >
            <span className="text-white">
              {item.name}
              <span className="block text-xs text-zinc-500">
                {item.categoryName} · {item.audioCount} audio
              </span>
            </span>
            <span className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setEditingId(item.id);
                  setName(item.name);
                  setCategoryId(item.categoryId);
                }}
              >
                Sửa
              </Button>
              <Button
                variant="danger"
                disabled={saving}
                onClick={() => {
                  if (
                    confirm(
                      `Xóa seri "${item.name}"? Audio trong seri vẫn được giữ.`,
                    )
                  ) {
                    void run(deleteSeriesAction(scope, item.id));
                  }
                }}
              >
                Xóa
              </Button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
