import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ListPage({
  title,
  back,
  items,
  empty,
}: {
  title: string;
  back: { href: string; label: string };
  items: { href: string; name: string; note: string }[];
  empty: string;
}) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh] bg-[#FFF3F7] px-4 py-6 text-black">
        <div className="mx-auto max-w-3xl">
          <Link href={back.href} className="text-sm text-black/70">
            ← {back.label}
          </Link>
          <h1 className="my-4 text-3xl font-bold">{title}</h1>
          {items.length === 0 && <p className="text-black/60">{empty}</p>}
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-xl border border-[#F1D6E0] bg-white p-4 hover:bg-[#D6336C]/5"
                >
                  <span className="font-bold">{item.name}</span>
                  <span className="block text-sm text-black/50">
                    {item.note}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
