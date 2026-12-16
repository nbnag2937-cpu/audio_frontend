import {
  listCategoriesAction,
  listSeriesAction,
} from "@/actions/catalog.actions";
import SeriesManager from "@/components/catalog/SeriesManager";

export default async function SeriesPage() {
  const [categories, series] = await Promise.all([
    listCategoriesAction(),
    listSeriesAction("admin"),
  ]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-white">Seri truyện</h1>
      {series.error && (
        <p className="mb-4 text-sm text-red-400">{series.error}</p>
      )}
      <SeriesManager
        scope="admin"
        categories={categories}
        series={series.data ?? []}
      />
    </div>
  );
}
