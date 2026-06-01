"use client";

import type { PlaybackMode, Recording } from "@/types";

interface PlaybackMixerProps {
  mode: PlaybackMode;
  onModeChange: (mode: PlaybackMode) => void;
  recordings: Recording[];
  selectedRecordingId: string | null;
  onSelectRecording: (id: string) => void;
  onDeleteRecording: (id: string) => void;
  playbackRate: number;
  onPlaybackRateChange: (rate: number) => void;
  videoVolume: number;
  onVideoVolumeChange: (volume: number) => void;
}

const MODES: { value: PlaybackMode; label: string; icon: string }[] = [
  { value: "original", label: "Orijinal", icon: "🎬" },
  { value: "dubbed", label: "Benim Dublajım", icon: "🎙️" },
  { value: "mixed", label: "Karışık", icon: "🎚️" },
];

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

export default function PlaybackMixer({
  mode,
  onModeChange,
  recordings,
  selectedRecordingId,
  onSelectRecording,
  onDeleteRecording,
  playbackRate,
  onPlaybackRateChange,
  videoVolume,
  onVideoVolumeChange,
}: PlaybackMixerProps) {
  return (
    <div className="space-y-4 p-4 bg-gray-800/50 rounded-xl border border-gray-700">
      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">Oynatma Modu</h3>
        <div className="flex gap-2">
          {MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => onModeChange(m.value)}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                mode === m.value
                  ? "bg-amber-600 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">
          Video Ses Seviyesi
        </h3>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={videoVolume}
          onChange={(e) => onVideoVolumeChange(parseFloat(e.target.value))}
          className="w-full accent-amber-500"
        />
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-2">Hız</h3>
        <div className="flex gap-1.5">
          {SPEEDS.map((speed) => (
            <button
              key={speed}
              onClick={() => onPlaybackRateChange(speed)}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                playbackRate === speed
                  ? "bg-amber-600 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-gray-600"
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>

      {recordings.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-400 mb-2">
            Kayıtlarım ({recordings.length})
          </h3>
          <div className="space-y-1.5 max-h-32 overflow-y-auto">
            {recordings.map((rec) => (
              <div
                key={rec.id}
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                  selectedRecordingId === rec.id
                    ? "bg-amber-600/20 border border-amber-500/40"
                    : "bg-gray-700/50 hover:bg-gray-700"
                }`}
                onClick={() => onSelectRecording(rec.id)}
              >
                <span className="text-sm text-gray-300">
                  {new Date(rec.createdAt).toLocaleTimeString("tr-TR")}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteRecording(rec.id);
                  }}
                  className="text-gray-500 hover:text-red-400 text-sm px-2"
                >
                  Sil
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
