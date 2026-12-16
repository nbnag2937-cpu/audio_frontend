import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AudioPageClient from "../../[id]/AudioPageClient";
import { audioPath } from "@/lib/slug";
import { formatListenCount, formatVietnameseDate } from "@/lib/format";
import {
  fetchAudioBySlug,
  fetchRelatedAudios,
  fetchAllAudios,
} from "@/services/audio.service";

const SITE_NAME = "Audio Không Quảng Cáo";
const SITE_URL = "https://www.audiokhongquangcao.site";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const list = await fetchAllAudios({ limit: 100 });
  return list.map((a) => ({ slug: audioPath(a).replace("/audio/", "") }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const audio = await fetchAudioBySlug(slug);

  if (!audio) {
    return {
      title: `Không tìm thấy audio - ${SITE_NAME}`,
      robots: { index: false },
    };
  }

  const title = `${audio.title} - ${SITE_NAME}`;
  const description = `${audio.title}. ${formatListenCount(
    audio.currentListeners,
  )} lượt nghe. Cập nhật ${formatVietnameseDate(
    audio.createdAt,
  )}. Nghe miễn phí, không cần tài khoản, không quảng cáo.`;
  const url = `${SITE_URL}${audioPath(audio)}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      type: "music.song",
      url,
      locale: "vi_VN",
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const audio = await fetchAudioBySlug(slug);
  if (!audio) notFound();

  // Sai slug (đổi tên audio, link cũ) thì chuyển 301 về URL chuẩn
  if (`/audio/${slug}` !== audioPath(audio)) {
    permanentRedirect(audioPath(audio));
  }

  const related = await fetchRelatedAudios(audio.id, 8);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AudioObject",
      name: audio.title,
      datePublished: audio.createdAt,
      description: `${audio.title} - nghe miễn phí không quảng cáo`,
      url: `${SITE_URL}${audioPath(audio)}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: audio.title },
      ],
    },
  ];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <h1 className="sr-only">{audio.title}</h1>
      <AudioPageClient id={audio.id} />

      <nav aria-label="Audio liên quan" className="mx-auto max-w-3xl px-4 py-6">
        <h2 className="mb-2 text-lg font-bold">Audio liên quan</h2>
        <ul className="space-y-1">
          {related.map((a) => (
            <li key={a.id}>
              <Link href={audioPath(a)} className="hover:underline">
                {a.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Footer />
    </div>
  );
}
