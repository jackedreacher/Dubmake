"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { Clip, SubtitleCue, Recording, PlaybackMode } from "@/types";
import VideoPlayer, { type VideoPlayerHandle } from "./VideoPlayer";
import SubtitleDisplay from "./SubtitleDisplay";
import AudioRecorder from "./AudioRecorder";
import PlaybackMixer from "./PlaybackMixer";
import WaveformVisualizer from "./WaveformVisualizer";
import { useSubtitles } from "@/hooks/useSubtitles";
import { useMediaRecorder } from "@/hooks/useMediaRecorder";
import { useAudioPlayback } from "@/hooks/useAudioPlayback";
import { parseSRT, filterAndOffsetCues } from "@/lib/subtitle-parser";
import { translateCues } from "@/lib/translator";
import {
  saveRecording,
  getRecordingsForClip,
  getRecordingBlob,
  deleteRecording,
} from "@/lib/audio-storage";

interface DubbingStudioProps {
  clip: Clip;
}

export default function DubbingStudio({ clip }: DubbingStudioProps) {
  const videoRef = useRef<VideoPlayerHandle>(null);

  const [cues, setCues] = useState<SubtitleCue[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [videoVolume, setVideoVolume] = useState(0.3);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [selectedRecordingId, setSelectedRecordingId] = useState<string | null>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [subtitleLoading, setSubtitleLoading] = useState(true);
  const [subtitleOffset, setSubtitleOffset] = useState(0); // seconds, fine-tune sync

  const { activeCue, activeCueIndex, updateTime } = useSubtitles(cues);
  const recorder = useMediaRecorder();
  const playback = useAudioPlayback();

  useEffect(() => {
    async function loadSubtitles() {
      setSubtitleLoading(true);
      setCues([]);

      if (!clip.imdbId) {
        setSubtitleLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/subtitles?imdbId=${clip.imdbId}`);
        if (!res.ok) throw new Error(`status ${res.status}`);

        const text = await res.text();
        const parsed = parseSRT(text);
        if (parsed.length === 0) throw new Error("empty srt");

        const clipped = filterAndOffsetCues(parsed, clip.startTime, clip.endTime);
        const translated = await translateCues(clipped, clip.id);
        setCues(translated);
      } catch {
        setCues([]);
      } finally {
        setSubtitleLoading(false);
      }
    }

    loadSubtitles();
  }, [clip.id, clip.imdbId, clip.startTime, clip.endTime]);

  // Load recordings
  useEffect(() => {
    getRecordingsForClip(clip.id).then(setRecordings);
  }, [clip.id]);

  const subtitleOffsetRef = useRef(0);
  useEffect(() => { subtitleOffsetRef.current = subtitleOffset; }, [subtitleOffset]);

  // onTimeUpdate receives (absoluteTime, clipRelativeTime)
  const handleTimeUpdate = useCallback(
    (_absoluteTime: number, clipTime: number) => {
      setCurrentTime(clipTime);
      updateTime(clipTime + subtitleOffsetRef.current);
    },
    [updateTime]
  );

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      videoRef.current?.pause();
      playback.stopPlayback();
    } else {
      videoRef.current?.play();
      if (selectedRecordingId && playback.mode !== "original") {
        playback.playRecording(currentTime);
      }
    }
  }, [isPlaying, selectedRecordingId, playback, currentTime]);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = parseFloat(e.target.value);
      videoRef.current?.seek(time);
      setCurrentTime(time);
      updateTime(time);
    },
    [updateTime]
  );

  const handleStartRecording = useCallback(async () => {
    videoRef.current?.play();
    const success = await recorder.startRecording();
    if (success) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicStream(stream);
      } catch {
        // Visualizer won't work but recording continues
      }
    }
  }, [recorder]);

  const handleStopRecording = useCallback(async () => {
    videoRef.current?.pause();
    const blob = await recorder.stopRecording();
    micStream?.getTracks().forEach((t) => t.stop());
    setMicStream(null);

    if (blob.size > 0) {
      const rec = await saveRecording(clip.id, blob);
      setRecordings((prev) => [rec, ...prev]);
      setSelectedRecordingId(rec.id);
      await playback.loadAudio(blob);
    }
  }, [recorder, clip.id, playback, micStream]);

  const handleSelectRecording = useCallback(
    async (id: string) => {
      setSelectedRecordingId(id);
      const blob = await getRecordingBlob(id);
      if (blob) await playback.loadAudio(blob);
    },
    [playback]
  );

  const handleDeleteRecording = useCallback(
    async (id: string) => {
      await deleteRecording(id);
      setRecordings((prev) => prev.filter((r) => r.id !== id));
      if (selectedRecordingId === id) setSelectedRecordingId(null);
    },
    [selectedRecordingId]
  );

  const handleModeChange = useCallback(
    (mode: PlaybackMode) => {
      playback.setMode(mode);
      if (mode === "original") {
        setVideoVolume(1);
      } else if (mode === "dubbed") {
        setVideoVolume(0);
      } else {
        setVideoVolume(0.3);
      }
    },
    [playback]
  );

  function formatTime(s: number): string {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  return (
    <div className="max-w-7xl mx-auto p-4 lg:p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-white">
            {clip.title}
          </h1>
          <p className="text-sm text-gray-400">
            {clip.year} &middot; {clip.genre} &middot; {clip.description}
          </p>
        </div>
        <a
          href="/"
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm transition-colors"
        >
          ← Geri
        </a>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Video + Controls */}
        <div className="lg:col-span-2 space-y-3">
          <VideoPlayer
            ref={videoRef}
            src={clip.videoUrl}
            startTime={clip.startTime}
            endTime={clip.endTime}
            volume={videoVolume}
            playbackRate={playbackRate}
            onTimeUpdate={handleTimeUpdate}
            onDurationChange={setDuration}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              playback.stopPlayback();
            }}
          />

          {/* Active subtitle overlay */}
          {activeCue && (
            <div className="bg-gray-800/80 backdrop-blur rounded-lg p-3 text-center">
              <p className="text-amber-300 text-sm">{activeCue.text}</p>
              <p className="text-white font-semibold text-lg mt-1">
                {activeCue.translatedText || activeCue.text}
              </p>
            </div>
          )}

          {/* Transport controls */}
          <div className="flex items-center gap-3 bg-gray-800/50 rounded-xl p-3 border border-gray-700">
            <button
              onClick={togglePlayPause}
              className="w-10 h-10 flex items-center justify-center bg-amber-600 hover:bg-amber-500 rounded-full text-white font-bold transition-colors"
            >
              {isPlaying ? "⏸" : "▶"}
            </button>

            <span className="text-sm text-gray-400 font-mono w-12">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min="0"
              max={duration || 100}
              step="0.1"
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 accent-amber-500"
            />

            <span className="text-sm text-gray-400 font-mono w-12">
              {formatTime(duration)}
            </span>
          </div>

          {/* Recorder */}
          <AudioRecorder
            recorderState={recorder.state}
            onStart={handleStartRecording}
            onStop={handleStopRecording}
            onPause={recorder.pauseRecording}
            onResume={recorder.resumeRecording}
          />

          {/* Waveform */}
          {recorder.state.isRecording && (
            <WaveformVisualizer stream={micStream} isActive={recorder.state.isRecording} />
          )}
        </div>

        {/* Right: Subtitles + Mixer */}
        <div className="space-y-4">
          <div className="bg-gray-800/30 rounded-xl border border-gray-700 p-4 h-[400px]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-400">
                Altyazılar {subtitleLoading && <span className="text-amber-400">(yükleniyor...)</span>}
              </h2>
              {cues.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Senkron:</span>
                  <input
                    type="range"
                    min="-5"
                    max="5"
                    step="0.5"
                    value={subtitleOffset}
                    onChange={(e) => setSubtitleOffset(parseFloat(e.target.value))}
                    className="w-20 accent-amber-500"
                    title={`${subtitleOffset > 0 ? "+" : ""}${subtitleOffset}s`}
                  />
                  <span className="text-xs text-gray-500 w-8">
                    {subtitleOffset > 0 ? "+" : ""}{subtitleOffset}s
                  </span>
                  {subtitleOffset !== 0 && (
                    <button
                      onClick={() => setSubtitleOffset(0)}
                      className="text-xs text-gray-500 hover:text-gray-300"
                    >
                      ↺
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="h-[calc(100%-2rem)]">
              {!subtitleLoading && cues.length === 0 && !clip.subtitleUrl ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-2">
                  <span className="text-3xl">🔇</span>
                  <p className="text-gray-400 text-sm">Bu klip için altyazı bulunamadı.</p>
                  <p className="text-gray-600 text-xs">Filmi izleyerek kendi dublajınızı yapabilirsiniz.</p>
                </div>
              ) : (
                <SubtitleDisplay cues={cues} activeCueIndex={activeCueIndex} />
              )}
            </div>
          </div>

          <PlaybackMixer
            mode={playback.mode}
            onModeChange={handleModeChange}
            recordings={recordings}
            selectedRecordingId={selectedRecordingId}
            onSelectRecording={handleSelectRecording}
            onDeleteRecording={handleDeleteRecording}
            playbackRate={playbackRate}
            onPlaybackRateChange={setPlaybackRate}
            videoVolume={videoVolume}
            onVideoVolumeChange={setVideoVolume}
          />
        </div>
      </div>
    </div>
  );
}
