"use server";

import { apiFetch } from "@/lib/api-client";
import { AudioItem } from "@/types/audio";

interface CategoryList {
  id: string;
}
interface CategoryDetail {
  series: { id: string; name: string }[];
}
interface SeriesDetail {
  audios: AudioItem[];
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}

/**
 * Lay cac audio moi nhat cua seri co ten chua tu khoa (khong phan biet dau),
 * vi du "trinh tham" hoac "linh di". Tra ve [] neu khong thay.
 */
export async function getLatestFromSeriesAction(
  keyword: string,
  limit: number,
): Promise<AudioItem[]> {
  try {
    const categories = await apiFetch<CategoryList[]>("/api/public/categories");
    const details = await Promise.all(
      categories.map((c) =>
        apiFetch<CategoryDetail>(`/api/public/categories/${c.id}`).catch(
          () => ({ series: [] }) as CategoryDetail,
        ),
      ),
    );
    const key = normalize(keyword);
    const match = details
      .flatMap((d) => d.series)
      .find((s) => normalize(s.name).includes(key));
    if (!match) return [];
    const detail = await apiFetch<SeriesDetail>(
      `/api/public/series/${encodeURIComponent(match.id)}`,
    );
    return [...detail.audios].reverse().slice(0, limit);
  } catch {
    return [];
  }
}

/** "Dang nghe nhieu" thoi gian thuc: xep theo so nguoi dang nghe ngay luc nay */
export async function getListeningNowAction(limit: number): Promise<AudioItem[]> {
  try {
    return await apiFetch<AudioItem[]>(
      `/api/public/audios/listening-now?limit=${limit}`,
    );
  } catch {
    return [];
  }
}
