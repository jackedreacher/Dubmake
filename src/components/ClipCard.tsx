"use client";

import Link from "next/link";
import Image from "next/image";
import type { Clip } from "@/types";

interface ClipCardProps {
  clip: Clip;
}

export default function ClipCard({ clip }: ClipCardProps) {
  return (
    <Link
      href={`/practice/${clip.id}`}
      className="group block bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden hover:border-amber-500/50 transition-all hover:scale-[1.02]"
    >
      <div className="relative aspect-video bg-gray-900">
        <Image
          src={clip.thumbnailUrl}
          alt={clip.title}
          fill
          className="object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          unoptimized
        />
        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          {Math.floor(clip.duration / 60)}:{(clip.duration % 60)
            .toString()
            .padStart(2, "0")}
        </div>
        <div className="absolute top-2 left-2 bg-amber-600/90 text-white text-xs px-2 py-1 rounded font-medium">
          {clip.genre}
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-white group-hover:text-amber-400 transition-colors line-clamp-1">
          {clip.title}
        </h3>
        <p className="text-sm text-gray-400 mt-1 line-clamp-2">
          {clip.description}
        </p>
        <p className="text-xs text-gray-500 mt-2">{clip.year}</p>
      </div>
    </Link>
  );
}
