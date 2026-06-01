"use client";

import type { RecorderState } from "@/types";

interface AudioRecorderProps {
  recorderState: RecorderState;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function AudioRecorder({
  recorderState,
  onStart,
  onStop,
  onPause,
  onResume,
}: AudioRecorderProps) {
  const { isRecording, isPaused, duration } = recorderState;

  return (
    <div className="flex items-center gap-3 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
      {!isRecording ? (
        <button
          onClick={onStart}
          className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors"
        >
          <span className="w-3 h-3 rounded-full bg-white" />
          Kayda Başla
        </button>
      ) : (
        <>
          <button
            onClick={onStop}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-600 hover:bg-gray-500 text-white rounded-lg font-medium transition-colors"
          >
            <span className="w-3 h-3 rounded-sm bg-white" />
            Durdur
          </button>

          <button
            onClick={isPaused ? onResume : onPause}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors"
          >
            {isPaused ? "▶ Devam" : "⏸ Beklet"}
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <span
              className={`w-2.5 h-2.5 rounded-full ${isPaused ? "bg-yellow-400" : "bg-red-500 animate-pulse"}`}
            />
            <span className="text-sm font-mono text-gray-300">
              {formatDuration(duration)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
