"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import type { SubtitleCue } from "@/types";
import { getActiveCue } from "@/lib/subtitle-parser";

export function useSubtitles(cues: SubtitleCue[]) {
  const [activeCueIndex, setActiveCueIndex] = useState<number>(-1);
  const cuesRef = useRef(cues);

  useEffect(() => {
    cuesRef.current = cues;
  }, [cues]);

  const updateTime = useCallback((currentTime: number) => {
    const active = getActiveCue(cuesRef.current, currentTime);
    setActiveCueIndex(active ? active.index : -1);
  }, []);

  const activeCue = cues.find((c) => c.index === activeCueIndex) ?? null;

  return { activeCue, activeCueIndex, updateTime };
}
