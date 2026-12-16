import { notFound } from "next/navigation";
import ListPage from "@/components/catalog/ListPage";
import { apiFetch } from "@/lib/api-client";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await apiFetch<{
    name: string;
    series: { id: string; name: string; audioCount: number }[];
  }>(`/api/public/categories/${encodeURIComponent(id)}`).catch(() => null);
  if (!category) notFound();

  return (
    <ListPage
      title={category.name}
      back={{ href: "/", label: "Trang chủ" }}
      empty="Danh mục này chưa có seri nào."
      items={category.series.map((s) => ({
        href: `/seri/${s.id}`,
        name: s.name,
        note: `${s.audioCount} audio`,
      }))}
    />
  );
}
