import { listCategoriesAction } from "@/actions/catalog.actions";
import CategoryManager from "@/components/catalog/CategoryManager";

export default async function CategoriesPage() {
  const categories = await listCategoriesAction();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-white">Danh mục</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
