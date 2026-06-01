"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import DubbingStudio from "@/components/DubbingStudio";
import { getClipById } from "@/lib/archive";

export default function PracticePage({
  params,
}: {
  params: Promise<{ clipId: string }>;
}) {
  const { clipId } = use(params);
  const clip = getClipById(clipId);

  if (!clip) {
    notFound();
  }

  return <DubbingStudio clip={clip} />;
}
