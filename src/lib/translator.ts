import type { SubtitleCue } from "@/types";

const CACHE_PREFIX = "dubmake_translation_";

function getCacheKey(clipId: string): string {
  return `${CACHE_PREFIX}${clipId}`;
}

export function getCachedTranslation(clipId: string): SubtitleCue[] | null {
  if (typeof window === "undefined") return null;
  const cached = localStorage.getItem(getCacheKey(clipId));
  if (!cached) return null;
  return JSON.parse(cached) as SubtitleCue[];
}

export function setCachedTranslation(
  clipId: string,
  cues: SubtitleCue[]
): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(getCacheKey(clipId), JSON.stringify(cues));
}

export async function translateCues(
  cues: SubtitleCue[],
  clipId: string
): Promise<SubtitleCue[]> {
  const cached = getCachedTranslation(clipId);
  if (cached) return cached;

  const texts = cues.map((cue) => cue.text);

  const response = await fetch("/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts, sourceLang: "en", targetLang: "tr" }),
  });

  if (!response.ok) {
    return cues.map((cue) => ({ ...cue, translatedText: cue.text }));
  }

  const { translations } = (await response.json()) as {
    translations: string[];
  };

  const translatedCues = cues.map((cue, i) => ({
    ...cue,
    translatedText: translations[i] || cue.text,
  }));

  setCachedTranslation(clipId, translatedCues);
  return translatedCues;
}
