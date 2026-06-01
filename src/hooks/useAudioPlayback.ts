"use client";

import { useState, useRef, useCallback } from "react";
import type { PlaybackMode } from "@/types";

export function useAudioPlayback() {
  const [mode, setMode] = useState<PlaybackMode>("original");
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  const loadAudio = useCallback(async (blob: Blob) => {
    const ctx = new AudioContext();
    audioContextRef.current = ctx;
    const arrayBuffer = await blob.arrayBuffer();
    audioBufferRef.current = await ctx.decodeAudioData(arrayBuffer);
  }, []);

  const playRecording = useCallback(
    (startOffset = 0) => {
      const ctx = audioContextRef.current;
      const buffer = audioBufferRef.current;
      if (!ctx || !buffer) return;

      sourceRef.current?.stop();

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const gain = ctx.createGain();
      gain.gain.value = mode === "original" ? 0 : 1;
      gainRef.current = gain;

      source.connect(gain).connect(ctx.destination);
      source.start(0, startOffset);
      sourceRef.current = source;
    },
    [mode]
  );

  const stopPlayback = useCallback(() => {
    sourceRef.current?.stop();
    sourceRef.current = null;
  }, []);

  const updateGain = useCallback(
    (newMode: PlaybackMode) => {
      setMode(newMode);
      if (gainRef.current) {
        gainRef.current.gain.value = newMode === "original" ? 0 : 1;
      }
    },
    []
  );

  return {
    mode,
    setMode: updateGain,
    loadAudio,
    playRecording,
    stopPlayback,
    hasAudio: audioBufferRef.current !== null,
  };
}
