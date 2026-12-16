import { notFound } from "next/navigation";
import ListPage from "@/components/catalog/ListPage";
import { apiFetch } from "@/lib/api-client";
import { formatDuration } from "@/lib/format";
import { audioPath } from "@/lib/slug";
import { AudioItem } from "@/types/audio";

export default async function SeriesDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const series = await apiFetch<{
    name: string;
    category: { id: string; name: string };
    audios: AudioItem[];
  }>(`/api/public/series/${encodeURIComponent(id)}`).catch(() => null);
  if (!series) notFound();

  return (
    <ListPage
      title={series.name}
      back={{
        href: `/danh-muc/${series.category.id}`,
        label: series.category.name,
      }}
      empty="Seri này chưa có audio nào."
      items={series.audios.map((audio) => ({
        href: audioPath(audio),
        name: audio.title,
        note: formatDuration(
          audio.parts.reduce((sum, part) => sum + part.durationSec, 0),
        ),
      }))}
    />
  );
}
