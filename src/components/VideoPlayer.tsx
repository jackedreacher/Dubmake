"use client";

import { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";

export interface VideoPlayerHandle {
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getElement: () => HTMLVideoElement | null;
}

interface VideoPlayerProps {
  src: string;
  startTime?: number;
  endTime?: number;
  volume: number;
  playbackRate: number;
  onTimeUpdate: (currentTime: number, clipTime: number) => void;
  onDurationChange: (clipDuration: number) => void;
  onPlay: () => void;
  onPause: () => void;
  onEnded: () => void;
}

const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  function VideoPlayer(
    {
      src,
      startTime = 0,
      endTime,
      volume,
      playbackRate,
      onTimeUpdate,
      onDurationChange,
      onPlay,
      onPause,
      onEnded,
    },
    ref
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const startTimeRef = useRef(startTime);
    const endTimeRef = useRef(endTime);

    useEffect(() => {
      startTimeRef.current = startTime;
      endTimeRef.current = endTime;
    }, [startTime, endTime]);

    useImperativeHandle(ref, () => ({
      play: () => videoRef.current?.play(),
      pause: () => videoRef.current?.pause(),
      // seek receives clip-relative time (0 = startTime)
      seek: (clipTime: number) => {
        if (videoRef.current)
          videoRef.current.currentTime = startTimeRef.current + clipTime;
      },
      getCurrentTime: () =>
        Math.max(0, (videoRef.current?.currentTime ?? 0) - startTimeRef.current),
      getDuration: () => {
        const end = endTimeRef.current ?? videoRef.current?.duration ?? 0;
        return Math.max(0, end - startTimeRef.current);
      },
      getElement: () => videoRef.current,
    }));

    useEffect(() => {
      if (videoRef.current) videoRef.current.volume = volume;
    }, [volume]);

    useEffect(() => {
      if (videoRef.current) videoRef.current.playbackRate = playbackRate;
    }, [playbackRate]);

    const handleTimeUpdate = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;

      const clipTime = video.currentTime - startTimeRef.current;

      // Stop at endTime
      if (endTimeRef.current !== undefined && video.currentTime >= endTimeRef.current) {
        video.pause();
        video.currentTime = startTimeRef.current;
        onEnded();
        return;
      }

      onTimeUpdate(video.currentTime, Math.max(0, clipTime));
    }, [onTimeUpdate, onEnded]);

    const handleLoadedMetadata = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;

      video.currentTime = startTimeRef.current;

      const clipDuration =
        endTimeRef.current !== undefined
          ? endTimeRef.current - startTimeRef.current
          : video.duration - startTimeRef.current;

      onDurationChange(clipDuration);
    }, [onDurationChange]);

    return (
      <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
        <video
          ref={videoRef}
          src={src}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={onPlay}
          onPause={onPause}
          preload="metadata"
        />
      </div>
    );
  }
);

export default VideoPlayer;
