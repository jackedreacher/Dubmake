import type { SubtitleCue } from "@/types";

function parseTimestamp(timestamp: string): number {
  const parts = timestamp.trim().replace(",", ".").split(":");
  const hours = parseFloat(parts[0]);
  const minutes = parseFloat(parts[1]);
  const seconds = parseFloat(parts[2]);
  return hours * 3600 + minutes * 60 + seconds;
}

export function parseSRT(srtContent: string): SubtitleCue[] {
  const blocks = srtContent.trim().split(/\n\s*\n/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block.trim().split("\n");
    if (lines.length < 3) continue;

    const index = parseInt(lines[0], 10);
    if (isNaN(index)) continue;

    const timeParts = lines[1].split("-->");
    if (timeParts.length !== 2) continue;

    const startTime = parseTimestamp(timeParts[0]);
    const endTime = parseTimestamp(timeParts[1]);
    const raw = lines.slice(2).join(" ").trim();
    const text = raw.replace(/<[^>]+>/g, "").trim();

    cues.push({
      index,
      startTime,
      endTime,
      text,
      translatedText: "",
    });
  }

  return cues;
}

export function parseWebVTT(vttContent: string): SubtitleCue[] {
  const lines = vttContent.trim().split("\n");
  const cues: SubtitleCue[] = [];
  let index = 0;
  let i = 0;

  // Skip WEBVTT header
  while (i < lines.length && !lines[i].includes("-->")) {
    i++;
  }

  while (i < lines.length) {
    const line = lines[i].trim();

    if (line.includes("-->")) {
      const timeParts = line.split("-->");
      const startTime = parseTimestamp(timeParts[0]);
      const endTime = parseTimestamp(timeParts[1].split(" ")[0]);

      const textLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== "") {
        textLines.push(lines[i].trim());
        i++;
      }

      index++;
      cues.push({
        index,
        startTime,
        endTime,
        text: textLines.join(" "),
        translatedText: "",
      });
    } else {
      i++;
    }
  }

  return cues;
}

export function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}.${ms.toString().padStart(3, "0")}`;
}

export function cuesToWebVTT(cues: SubtitleCue[]): string {
  let vtt = "WEBVTT\n\n";
  for (const cue of cues) {
    vtt += `${formatTimestamp(cue.startTime)} --> ${formatTimestamp(cue.endTime)}\n`;
    vtt += `${cue.translatedText || cue.text}\n\n`;
  }
  return vtt;
}

export function getActiveCue(
  cues: SubtitleCue[],
  currentTime: number
): SubtitleCue | null {
  return (
    cues.find(
      (cue) => currentTime >= cue.startTime && currentTime <= cue.endTime
    ) ?? null
  );
}

/**
 * Filters cues to the clip's [startTime, endTime] window and
 * re-offsets their timestamps to be clip-relative (0 = clip start).
 */
export function filterAndOffsetCues(
  cues: SubtitleCue[],
  clipStart: number,
  clipEnd: number
): SubtitleCue[] {
  return cues
    .filter((c) => c.endTime > clipStart && c.startTime < clipEnd)
    .map((c, i) => ({
      ...c,
      index: i + 1,
      startTime: Math.max(0, c.startTime - clipStart),
      endTime: Math.min(clipEnd - clipStart, c.endTime - clipStart),
    }));
}
