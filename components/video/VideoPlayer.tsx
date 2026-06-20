"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Bookmark,
  StickyNote,
  SkipBack,
  SkipForward,
  Settings,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api/client";

interface Chapter {
  id: string;
  title: string;
  startTime: number;
  order: number;
}

interface Bookmark {
  id: string;
  timestamp: number;
  label: string | null;
}

interface VideoPlayerProps {
  lessonId: string;
  courseId: string;
  videoUrl: string;
  title: string;
  chapters: Chapter[];
  onProgress?: (position: number) => void;
  onComplete?: () => void;
}

export function VideoPlayer({
  lessonId,
  courseId,
  videoUrl,
  title,
  chapters,
  onProgress,
  onComplete,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showChapters, setShowChapters] = useState(false);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [showBookmarkInput, setShowBookmarkInput] = useState(false);
  const [bookmarkLabel, setBookmarkLabel] = useState("");
  const controlsTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Load bookmarks
  useEffect(() => {
    api
      .get<Bookmark[]>(`/video/bookmarks/${lessonId}`)
      .then(setBookmarks)
      .catch(() => {});
  }, [lessonId]);

  // Auto-hide controls
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(controlsTimeout.current);
    controlsTimeout.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  }, [playing]);

  useEffect(() => {
    return () => clearTimeout(controlsTimeout.current);
  }, []);

  // Progress tracking
  const progressRef = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => {
    if (playing) {
      progressRef.current = setInterval(async () => {
        if (!videoRef.current) return;
        const pos = Math.floor(videoRef.current.currentTime);

        await api.post(`/video/progress/${lessonId}`, {
          watchedSeconds: Math.floor(videoRef.current.currentTime),
          lastPosition: pos,
        }).catch(() => {});

        await api.post("/video/watch", {
          courseId,
          lessonId,
          duration: 30, // 30-second interval
        }).catch(() => {});

        onProgress?.(pos);
      }, 30000); // Every 30 seconds
    }
    return () => clearInterval(progressRef.current);
  }, [playing, lessonId, courseId, onProgress]);

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setPlaying(!playing);
    resetControlsTimer();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    videoRef.current.currentTime = pos * duration;
    setCurrentTime(videoRef.current.currentTime);
  };

  const skip = (seconds: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.max(
      0,
      Math.min(videoRef.current.currentTime + seconds, duration),
    );
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setFullscreen(true);
    } else {
      await document.exitFullscreen();
      setFullscreen(false);
    }
  };

  const addBookmark = async () => {
    try {
      const bm = await api.post<Bookmark>("/video/bookmarks", {
        lessonId,
        timestamp: Math.floor(currentTime),
        label: bookmarkLabel || null,
      });
      setBookmarks((prev) => [...prev, bm]);
      setBookmarkLabel("");
      setShowBookmarkInput(false);
    } catch {}
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div
      ref={containerRef}
      className="group relative aspect-video overflow-hidden rounded-2xl bg-black"
      onMouseMove={resetControlsTimer}
      onMouseLeave={() => playing && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="h-full w-full cursor-pointer"
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => {
          setPlaying(false);
          onComplete?.();
        }}
        playsInline
      />

      {/* Chapter markers on timeline */}
      {chapters.length > 0 && duration > 0 && (
        <div className="absolute bottom-16 left-0 right-0 px-4">
          <div className="relative h-6">
            {chapters.map((ch) => (
              <button
                key={ch.id}
                className="absolute -translate-x-1/2 text-xs text-white/60 hover:text-white transition"
                style={{ left: `${(ch.startTime / duration) * 100}%` }}
                onClick={() => {
                  if (videoRef.current) {
                    videoRef.current.currentTime = ch.startTime;
                  }
                }}
              >
                {ch.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div
        className={cn(
          "absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/60 via-transparent to-black/30 transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      >
        {/* Top bar: Title + Chapters toggle */}
        <div className="flex items-center justify-between p-4">
          <span className="text-sm font-medium text-white truncate">{title}</span>
          {chapters.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-white/80 hover:text-white"
              onClick={() => setShowChapters(!showChapters)}
            >
              <ChevronDown className="mr-1 h-4 w-4" />
              Chapters
            </Button>
          )}
        </div>

        {/* Center play button */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <button
            onClick={togglePlay}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur transition hover:bg-white/30"
          >
            {playing ? (
              <Pause className="h-8 w-8 text-white" />
            ) : (
              <Play className="ml-1 h-8 w-8 text-white" />
            )}
          </button>
        </div>

        {/* Bottom controls */}
        <div className="space-y-2 p-4">
          {/* Progress bar */}
          <div
            className="group relative h-1.5 cursor-pointer rounded-full bg-white/30 transition-all hover:h-2"
            onClick={handleSeek}
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
            />
            {bookmarks.map((bm) => (
              <div
                key={bm.id}
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400 cursor-pointer"
                style={{ left: `${(bm.timestamp / (duration || 1)) * 100}%` }}
                title={bm.label || `Bookmark at ${formatTime(bm.timestamp)}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (videoRef.current) {
                    videoRef.current.currentTime = bm.timestamp;
                  }
                }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button onClick={togglePlay} className="text-white/80 hover:text-white">
                {playing ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5" />
                )}
              </button>
              <button
                onClick={() => skip(-10)}
                className="text-white/80 hover:text-white"
              >
                <SkipBack className="h-5 w-5" />
              </button>
              <button
                onClick={() => skip(10)}
                className="text-white/80 hover:text-white"
              >
                <SkipForward className="h-5 w-5" />
              </button>

              <button
                onClick={() => setMuted(!muted)}
                className="text-white/80 hover:text-white"
              >
                {muted ? (
                  <VolumeX className="h-5 w-5" />
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setVolume(v);
                  setMuted(v === 0);
                  if (videoRef.current) videoRef.current.volume = v;
                }}
                className="w-20 accent-primary"
              />

              <span className="text-xs text-white/60">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Bookmark */}
              <div className="relative">
                <button
                  onClick={() => setShowBookmarkInput(!showBookmarkInput)}
                  className="text-white/80 hover:text-white"
                >
                  <Bookmark className="h-5 w-5" />
                </button>
                {showBookmarkInput && (
                  <div className="absolute bottom-10 right-0 flex gap-2 rounded-xl bg-popover p-2 shadow-lg">
                    <input
                      type="text"
                      value={bookmarkLabel}
                      onChange={(e) => setBookmarkLabel(e.target.value)}
                      placeholder="Bookmark label..."
                      className="w-40 rounded-lg border bg-background px-2 py-1 text-xs"
                      autoFocus
                    />
                    <Button size="sm" onClick={addBookmark}>
                      Save
                    </Button>
                  </div>
                )}
              </div>

              {/* Playback speed */}
              <div className="relative group/speed">
                <button className="text-xs font-medium text-white/80 hover:text-white">
                  {playbackRate}x
                </button>
                <div className="absolute bottom-8 right-0 hidden flex-col rounded-xl bg-popover p-1 shadow-lg group-hover/speed:flex">
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      className={cn(
                        "rounded-lg px-3 py-1 text-xs transition hover:bg-accent",
                        playbackRate === rate && "bg-primary/10 text-primary",
                      )}
                      onClick={() => {
                        setPlaybackRate(rate);
                        if (videoRef.current) videoRef.current.playbackRate = rate;
                      }}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Fullscreen */}
              <button
                onClick={toggleFullscreen}
                className="text-white/80 hover:text-white"
              >
                {fullscreen ? (
                  <Minimize className="h-5 w-5" />
                ) : (
                  <Maximize className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapters panel */}
      {showChapters && chapters.length > 0 && (
        <div className="absolute right-4 top-16 w-64 rounded-2xl border bg-popover p-2 shadow-xl">
          <h4 className="px-2 py-1 text-sm font-semibold">Chapters</h4>
          {chapters.map((ch) => (
            <button
              key={ch.id}
              className={cn(
                "flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm transition hover:bg-accent",
                Math.floor(currentTime) >= ch.startTime &&
                  Math.floor(currentTime) < ch.startTime + 60 &&
                  "bg-primary/10 text-primary",
              )}
              onClick={() => {
                if (videoRef.current) videoRef.current.currentTime = ch.startTime;
                setShowChapters(false);
              }}
            >
              <span className="text-xs text-muted-foreground">{formatTime(ch.startTime)}</span>
              <span className="truncate">{ch.title}</span>
            </button>
          ))}
        </div>
      )}

      {/* Bookmark indicators on timeline */}
      {bookmarks.length > 0 && (
        <div className="absolute bottom-20 right-4 space-y-1">
          {bookmarks.slice(0, 3).map((bm) => (
            <button
              key={bm.id}
              className="flex items-center gap-1 rounded-lg bg-black/40 px-2 py-1 text-xs text-white backdrop-blur hover:bg-black/60"
              onClick={() => {
                if (videoRef.current) videoRef.current.currentTime = bm.timestamp;
              }}
            >
              <Bookmark className="h-3 w-3 text-yellow-400" />
              {bm.label || formatTime(bm.timestamp)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
