import Link from "next/link";
import { listCategoriesAction } from "@/actions/catalog.actions";

export default async function CategoryLinks() {
  const categories = await listCategoriesAction();
  if (categories.length === 0) return null;

  return (
    <nav className="flex flex-wrap gap-2 bg-[#FFF3F7] px-4 py-4 sm:px-6 md:px-8 lg:px-20 xl:px-60">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/danh-muc/${category.id}`}
          className="rounded-full border border-[#F1D6E0] bg-white px-4 py-2 text-sm font-semibold text-[#7A1140] hover:bg-[#D6336C]/10"
        >
          {category.name}
        </Link>
      ))}
    </nav>
  );
}
