import { getAudioDetailAction, listAudiosAction } from "@/actions/user.actions";
import { AudioItem } from "@/types/audio";

const MAX_PAGE_SIZE = 100;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 phút: audio mới đăng sẽ xuất hiện sau tối đa 5 phút

let cachedAllAudio: AudioItem[] | null = null;
let cachedAt = 0;
let inFlightRequest: Promise<AudioItem[]> | null = null;

async function fetchAllAudioFromApi(): Promise<AudioItem[]> {
  const items: AudioItem[] = [];
  let page = 1;
  let total = Infinity;

  while (items.length < total) {
    const res = await listAudiosAction({
      page,
      pageSize: MAX_PAGE_SIZE,
      sort: "newest",
    });

    items.push(...res.items);
    total = res.total;

    if (res.items.length === 0) break;

    page++;
  }

  return items;
}

export async function getAllAudio(): Promise<AudioItem[]> {
  if (cachedAllAudio && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedAllAudio;
  }

  if (!inFlightRequest) {
    inFlightRequest = fetchAllAudioFromApi()
      .then((items) => {
        cachedAllAudio = items;
        cachedAt = Date.now();
        return items;
      })
      .finally(() => {
        inFlightRequest = null;
      });
  }

  return inFlightRequest;
}

export function invalidateAllAudioCache(): void {
  cachedAllAudio = null;
  cachedAt = 0;
  inFlightRequest = null;
}

export async function getNewReleaseAudio(count = 4): Promise<AudioItem[]> {
  const all = await getAllAudio();
  return all.slice(0, count);
}

export async function getAudioById(id: string): Promise<AudioItem | undefined> {
  // Hoi thang backend: danh sach cache 5 phut chua co truyen moi dang
  try {
    return await getAudioDetailAction(id);
  } catch {
    return undefined;
  }
}

export async function getAdjacentAudioId(
  currentId: string,
  direction: "next" | "prev",
): Promise<string | undefined> {
  const all = await getAllAudio();
  const currentIndex = all.findIndex((audio) => audio.id === currentId);
  if (currentIndex === -1) return undefined;

  const offset = direction === "next" ? 1 : -1;
  const targetIndex = (currentIndex + offset + all.length) % all.length;

  return all[targetIndex]?.id;
}

// Chỉ dùng ở client (phần đề xuất động). KHÔNG dùng để render server cho SEO,
// vì mỗi lần render ra một danh sách khác nhau -> lỗi hydration và link không ổn định.
export async function getRandomRecommendedAudio(
  excludeId: string,
  count: number,
): Promise<AudioItem[]> {
  const all = await getAllAudio();
  const pool = all.filter((audio) => audio.id !== excludeId);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export async function fetchAudioById(
  id: string,
): Promise<AudioItem | undefined> {
  return getAudioById(id);
}

export async function fetchRecommendedAudio(
  excludeId: string,
  count = 8,
): Promise<AudioItem[]> {
  return getRandomRecommendedAudio(excludeId, count);
}

/* ------------------------------------------------------------------ */
/* Các hàm bổ sung cho SEO (URL dạng /audio/ten-audio-<id>)            */
/* ------------------------------------------------------------------ */

// Tìm audio theo slug dạng "ten-audio-<id>".
// Không cần biết định dạng id, chỉ kiểm tra slug kết thúc bằng "-<id>".
export async function fetchAudioBySlug(
  slug: string,
): Promise<AudioItem | undefined> {
  // id la uuid 36 ky tu o cuoi slug, id cu dang khac thi tim trong danh sach
  const uuid = slug.match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/)?.[0];
  if (uuid) return getAudioById(uuid);
  const all = await getAllAudio();
  return all.find((audio) => slug.endsWith(`-${audio.id}`));
}

// Lấy toàn bộ audio (hoặc N audio mới nhất) cho sitemap, generateStaticParams...
export async function fetchAllAudios(opts?: {
  limit?: number;
}): Promise<AudioItem[]> {
  const all = await getAllAudio();
  return opts?.limit ? all.slice(0, opts.limit) : all;
}

export async function countAudios(): Promise<number> {
  return (await getAllAudio()).length;
}

// Phân trang cho trang danh sách /trang/[page] (page bắt đầu từ 1)
export async function fetchAudiosPage(
  page: number,
  pageSize = 30,
): Promise<{ items: AudioItem[]; totalPages: number }> {
  const all = await getAllAudio();
  const safePage = Math.max(1, Math.floor(page) || 1);
  const start = (safePage - 1) * pageSize;
  return {
    items: all.slice(start, start + pageSize),
    totalPages: Math.max(1, Math.ceil(all.length / pageSize)),
  };
}

// Audio liên quan cho SEO: cố định, ổn định giữa các lần render.
// Lấy các audio đứng ngay sau audio hiện tại (vòng lại đầu danh sách khi hết).
export async function fetchRelatedAudios(
  currentId: string,
  count = 8,
): Promise<AudioItem[]> {
  const all = await getAllAudio();
  const index = all.findIndex((audio) => audio.id === currentId);
  if (index === -1) return all.slice(0, count);

  const related: AudioItem[] = [];
  for (let i = 1; i < all.length && related.length < count; i++) {
    related.push(all[(index + i) % all.length]);
  }
  return related;
}
