"use client";

import { useEffect, useRef, useMemo } from "react";
import type { SubtitleCue } from "@/types";

interface SubtitleDisplayProps {
  cues: SubtitleCue[];
  activeCueIndex: number;
}

interface SpeakerLine {
  speakerId: number;
  text: string;
  translation: string;
}

const SPEAKER_COLORS = [
  { dot: "bg-sky-400",    name: "text-sky-400",    label: "bg-sky-400/10 border-sky-400/30" },
  { dot: "bg-rose-400",   name: "text-rose-400",   label: "bg-rose-400/10 border-rose-400/30" },
  { dot: "bg-emerald-400",name: "text-emerald-400",label: "bg-emerald-400/10 border-emerald-400/30" },
  { dot: "bg-violet-400", name: "text-violet-400", label: "bg-violet-400/10 border-violet-400/30" },
];

/**
 * Splits a cue's text into per-speaker lines.
 * Lines starting with "- " are distinct speakers.
 * Tracks a global speaker map across all cues for consistent coloring.
 */
function splitSpeakers(
  text: string,
  translation: string,
  speakerMap: Map<string, number>
): SpeakerLine[] {
  // Split on " - " or line-start "- "
  const rawLines = text
    .split(/(?:^|\s)-\s+/m)
    .map((l) => l.trim())
    .filter(Boolean);

  const translationLines = translation
    .split(/(?:^|\s)-\s+/m)
    .map((l) => l.trim())
    .filter(Boolean);

  if (rawLines.length <= 1) {
    // Single speaker — use the first speaker slot for this cue's sequence
    const key = `solo-${text.substring(0, 20)}`;
    if (!speakerMap.has(key)) {
      // Assign based on current map size
      speakerMap.set(key, speakerMap.size % SPEAKER_COLORS.length);
    }
    return [
      {
        speakerId: speakerMap.get(key)!,
        text: rawLines[0] ?? text,
        translation: translationLines[0] ?? translation,
      },
    ];
  }

  return rawLines.map((line, i) => {
    const key = `speaker-${i}`;
    if (!speakerMap.has(key)) {
      speakerMap.set(key, i % SPEAKER_COLORS.length);
    }
    return {
      speakerId: speakerMap.get(key)!,
      text: line,
      translation: translationLines[i] ?? line,
    };
  });
}

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export default function SubtitleDisplay({
  cues,
  activeCueIndex,
}: SubtitleDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRef.current) {
      activeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeCueIndex]);

  // Build speaker assignments once per cue set
  const speakerMap = useMemo(() => new Map<string, number>(), [cues]);

  const parsedCues = useMemo(
    () =>
      cues.map((cue) => ({
        cue,
        lines: splitSpeakers(cue.text, cue.translatedText, speakerMap),
      })),
    [cues, speakerMap]
  );

  if (cues.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <p>Altyazı yükleniyor...</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="overflow-y-auto h-full space-y-1.5 pr-1"
    >
      {parsedCues.map(({ cue, lines }) => {
        const isActive = cue.index === activeCueIndex;

        return (
          <div
            key={cue.index}
            ref={isActive ? activeRef : undefined}
            className={`rounded-lg overflow-hidden transition-all duration-200 ${
              isActive
                ? "ring-1 ring-amber-500/60 shadow-lg shadow-amber-500/10"
                : "opacity-60 hover:opacity-90"
            }`}
          >
            {/* Timestamp strip */}
            <div className={`px-3 py-0.5 flex items-center gap-2 ${isActive ? "bg-amber-500/10" : "bg-gray-800/40"}`}>
              <span className="text-[10px] font-mono text-gray-500">
                {formatTime(cue.startTime)}
              </span>
              {isActive && (
                <span className="text-[10px] text-amber-500 font-medium tracking-wide uppercase">
                  ▶ Şu an
                </span>
              )}
            </div>

            {/* Speaker lines */}
            <div className="divide-y divide-gray-700/30">
              {lines.map((line, li) => {
                const color = SPEAKER_COLORS[line.speakerId % SPEAKER_COLORS.length];
                return (
                  <div key={li} className="flex gap-0 group">
                    {/* Speaker color bar */}
                    <div className={`w-1 flex-shrink-0 ${color.dot} opacity-70`} />

                    <div className={`flex-1 px-3 py-2 ${isActive ? "bg-gray-800/60" : "bg-gray-900/40"}`}>
                      {/* Speaker label */}
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${color.name} opacity-70`}>
                        Karakter {line.speakerId + 1}
                      </span>

                      {/* English */}
                      <p className={`text-sm leading-snug mt-0.5 ${isActive ? "text-gray-200" : "text-gray-400"}`}>
                        {line.text}
                      </p>

                      {/* Turkish */}
                      {line.translation && line.translation !== line.text && (
                        <p className={`text-sm leading-snug mt-1 font-medium ${isActive ? "text-white" : "text-gray-300"}`}>
                          {line.translation}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
