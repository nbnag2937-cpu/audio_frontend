"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteCategoryAction,
  saveCategoryAction,
} from "@/actions/catalog.actions";
import { Category } from "@/types/catalog";
import Button from "../ui/Button copy";

export default function CategoryManager({
  categories,
}: {
  categories: Category[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function run(action: Promise<{ error?: string }>) {
    setSaving(true);
    setError(null);
    const result = await action;
    setSaving(false);
    if (result.error) return setError(result.error);
    setEditingId(null);
    setName("");
    router.refresh();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void run(saveCategoryAction(editingId, name));
  }

  return (
    <div className="max-w-2xl space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Tên danh mục, ví dụ: Truyện ma"
          maxLength={100}
          required
          className="w-full rounded-lg border border-[#24443a] bg-[#0c1e19] px-3 py-2 text-sm text-white"
        />
        <Button type="submit" disabled={saving} className="shrink-0">
          {editingId ? "Lưu tên" : "Thêm danh mục"}
        </Button>
        {editingId && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setEditingId(null);
              setName("");
            }}
          >
            Hủy
          </Button>
        )}
      </form>
      {error && <p className="text-sm text-red-400">{error}</p>}
      {categories.length === 0 && (
        <p className="text-sm text-zinc-400">Chưa có danh mục nào.</p>
      )}
      <ul className="space-y-2">
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#1c3931] p-3"
          >
            <span className="text-white">
              {category.name}{" "}
              <span className="text-xs text-zinc-500">
                ({category.seriesCount} seri)
              </span>
            </span>
            <span className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setEditingId(category.id);
                  setName(category.name);
                }}
              >
                Sửa
              </Button>
              <Button
                variant="danger"
                disabled={saving}
                onClick={() => {
                  if (confirm(`Xóa danh mục "${category.name}"?`)) {
                    void run(deleteCategoryAction(category.id));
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
