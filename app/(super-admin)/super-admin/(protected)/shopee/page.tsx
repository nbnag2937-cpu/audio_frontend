import { getAdDefaultAction } from "@/actions/ad-default.actions";
import AdDefaultForm from "@/components/catalog/AdDefaultForm";

export default async function ShopeeDefaultPage() {
  const { data, error } = await getAdDefaultAction("super");

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-white">
        Link Shopee mặc định
      </h1>
      {data ? (
        <AdDefaultForm scope="super" initial={data} />
      ) : (
        <p className="text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}
