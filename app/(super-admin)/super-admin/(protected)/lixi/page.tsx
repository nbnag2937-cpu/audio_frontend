import { listLicensesAction } from "@/actions/license.actions";
import LicenseManager from "@/components/license/LicenseManager";

export const dynamic = "force-dynamic";

export default async function LixiLicensesPage() {
  const { data, error } = await listLicensesAction();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white">Mã khóa Lixi</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Tạo và quản lý mã kích hoạt phần mềm Lixi Dubbing Studio
      </p>
      <div className="mt-6">
        {data ? (
          <LicenseManager initial={data} />
        ) : (
          <p className="text-sm text-red-400">{error}</p>
        )}
      </div>
    </div>
  );
}
