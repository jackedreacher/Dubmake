export interface Clip {
  id: string;
  title: string;
  archiveId: string;
  imdbId?: string;
  description: string;
  year: number;
  duration: number;
  startTime: number;
  endTime: number;
  videoUrl: string;
  subtitleUrl: string;
  thumbnailUrl: string;
  genre: string;
}

export interface SubtitleCue {
  index: number;
  startTime: number;
  endTime: number;
  text: string;
  translatedText: string;
}

export interface Recording {
  id: string;
  clipId: string;
  createdAt: number;
  duration: number;
}

export type PlaybackMode = "original" | "dubbed" | "mixed";

export interface PlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackRate: number;
  playbackMode: PlaybackMode;
}

export interface RecorderState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  hasPermission: boolean;
}
