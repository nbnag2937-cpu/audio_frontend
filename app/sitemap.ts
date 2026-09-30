import type { MetadataRoute } from "next";
import { fetchAllAudios } from "@/services/audio.service";
import { audioPath } from "@/lib/slug";

const SITE_URL = "https://www.audiokhongquangcao.site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const audios = await fetchAllAudios();
  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    ...audios.map((a) => ({
      url: `${SITE_URL}${audioPath(a)}`,
      lastModified: a.createdAt,
    })),
  ];
}
