import Link from "next/link";
import { listCategoriesAction } from "@/actions/catalog.actions";

export default async function CategorySection() {
  const categories = await listCategoriesAction();
  if (categories.length === 0) return null;

  return (
    <section className="bg-[#FFF3F7] px-4 py-6 text-black sm:px-6 md:px-8 lg:px-20 xl:px-60">
      <h2 className="mb-4 text-xl font-bold">Danh mục</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/danh-muc/${category.id}`}
            className="rounded-xl border border-[#F1D6E0] bg-white p-4 hover:bg-[#D6336C]/5"
          >
            <span className="font-bold text-[#7A1140]">{category.name}</span>
            <span className="block text-sm text-black/50">
              {category.seriesCount} seri
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
