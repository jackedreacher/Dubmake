import type { Clip } from "@/types";
import clipsData from "@/data/clips.json";

export function getAllClips(): Clip[] {
  return clipsData as Clip[];
}

export function getClipById(id: string): Clip | undefined {
  return getAllClips().find((clip) => clip.id === id);
}

export function getRandomClip(): Clip {
  const clips = getAllClips();
  const index = Math.floor(Math.random() * clips.length);
  return clips[index];
}

export function getClipsByGenre(genre: string): Clip[] {
  return getAllClips().filter((clip) => clip.genre === genre);
}

export function getAvailableGenres(): string[] {
  const genres = new Set(getAllClips().map((clip) => clip.genre));
  return Array.from(genres).sort();
}

export function buildArchiveVideoUrl(archiveId: string, filename: string): string {
  return `https://archive.org/download/${archiveId}/${filename}`;
}

export function buildArchiveThumbnailUrl(archiveId: string): string {
  return `https://archive.org/services/img/${archiveId}`;
}
