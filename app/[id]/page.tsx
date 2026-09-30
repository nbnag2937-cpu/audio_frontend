import { notFound, permanentRedirect } from "next/navigation";
import { fetchAudioById } from "@/services/audio.service";
import { audioPath } from "@/lib/slug";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const audio = await fetchAudioById(id);
  if (!audio) notFound();
  permanentRedirect(audioPath(audio));
}
