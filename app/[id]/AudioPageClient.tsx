"use client";

import { useParams } from "next/navigation";
import AudioPageContent from "./AudioPageContent";

function AudioPageClient({ id }: { id?: string }) {
  const params = useParams<{ id: string }>();
  // /audio/[slug] truyen id vao, vi URL nay khong co params.id
  const audioId = id ?? params.id;

  return <AudioPageContent key={audioId} audioId={audioId} />;
}

export default AudioPageClient;
