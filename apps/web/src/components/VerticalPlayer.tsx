"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  ListVideo,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Drama } from "@/data/dramas";

interface VerticalPlayerProps {
  drama: Drama;
  initialEpisodeIndex?: number;
  isPremium: boolean;
  onClose: () => void;
  onUpgradeClick: () => void;
  onRecordHistory: (dramaId: string, episodeNumber: number) => void;
}

export function VerticalPlayer({
  drama,
  initialEpisodeIndex = 0,
  isPremium,
  onClose,
  onUpgradeClick,
  onRecordHistory,
}: VerticalPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [epIndex, setEpIndex] = useState(initialEpisodeIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showEpisodeList, setShowEpisodeList] = useState(false);

  // Simulasi iklan sela episode untuk pengguna FREE
  const [showingAd, setShowingAd] = useState(false);
  const [adCountdown, setAdCountdown] = useState(5);
  const [pendingEpIndex, setPendingEpIndex] = useState<number | null>(null);

  const currentEpisode = drama.episodes[epIndex] ?? drama.episodes[0];

  const activeSubtitle = currentEpisode?.subtitles.find(
    (cue) => currentTime >= cue.start && currentTime <= cue.end
  );

  useEffect(() => {
    if (!currentEpisode) return;
    onRecordHistory(drama.id, currentEpisode.number);
    setCurrentTime(0);
    if (!showingAd && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [epIndex, drama.id, showingAd]);

  useEffect(() => {
    if (!showingAd) return;
    if (adCountdown <= 0) {
      finishAd();
      return;
    }
    const timer = setTimeout(() => setAdCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [showingAd, adCountdown]);

  const finishAd = () => {
    setShowingAd(false);
    if (pendingEpIndex !== null) {
      setEpIndex(pendingEpIndex);
      setPendingEpIndex(null);
    }
  };

  const switchEpisode = (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= drama.episodes.length) return;
    setShowEpisodeList(false);

    if (!isPremium && targetIndex !== epIndex) {
      if (videoRef.current) videoRef.current.pause();
      setIsPlaying(false);
      setPendingEpIndex(targetIndex);
      setAdCountdown(5);
      setShowingAd(true);
      return;
    }

    setEpIndex(targetIndex);
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95">
      {/* Bingkai Vertikal 9:16 */}
      <div className="relative flex h-full w-full max-w-[430px] flex-col justify-between overflow-hidden bg-[#171521] shadow-2xl sm:h-[92vh] sm:rounded-3xl sm:border sm:border-white/10">
        {/* Video Stream */}
        <video
          ref={videoRef}
          src={currentEpisode.videoUrl}
          className="absolute inset-0 h-full w-full object-cover"
          playsInline
          muted={isMuted}
          onClick={togglePlay}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onEnded={() => {
            if (epIndex + 1 < drama.episodes.length) {
              switchEpisode(epIndex + 1);
            } else {
              setIsPlaying(false);
            }
          }}
        />

        {/* Gradasi Atas & Bawah */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

        {/* Header Player */}
        <div className="relative z-10 flex items-center justify-between p-4">
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md active:scale-95"
            aria-label="Tutup pemutar"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col items-center text-center">
            <span className="max-w-[200px] truncate text-sm font-bold text-white">
              {drama.title}
            </span>
            <span className="text-xs text-[#F04E83] font-semibold">
              Episode {currentEpisode.number} / {drama.episodes.length}
            </span>
          </div>

          <button
            onClick={toggleMute}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md active:scale-95"
            aria-label="Suara"
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>

        {/* Tombol Play Tengah saat Pause */}
        {!isPlaying && !showingAd && (
          <button
            onClick={togglePlay}
            className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F04E83]/90 text-white shadow-xl shadow-[#F04E83]/40 backdrop-blur-sm transition active:scale-95"
          >
            <Play className="h-8 w-8 fill-white ml-1" />
          </button>
        )}

        {/* Area Bawah: Subtitle + Kontrol Episode */}
        <div className="relative z-10 flex flex-col gap-3 p-4">
          {/* Subtitle Bahasa Indonesia */}
          <div className="min-h-[52px] flex items-end justify-center px-2 text-center">
            {activeSubtitle && (
              <span className="rounded-lg bg-black/75 px-3.5 py-1.5 text-sm font-medium leading-snug text-[#F7F5FA] shadow-md backdrop-blur-xs">
                {activeSubtitle.text}
              </span>
            )}
          </div>

          {/* Info Episode */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/70">{drama.genre}</p>
              <h3 className="text-sm font-semibold text-white">
                Ep. {currentEpisode.number}: {currentEpisode.title}
              </h3>
            </div>
            <button
              onClick={() => setShowEpisodeList(true)}
              className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md active:scale-95"
            >
              <ListVideo className="h-4 w-4 text-[#F04E83]" />
              Episode
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] transition-all duration-150"
              style={{
                width: `${duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0}%`,
              }}
            />
          </div>

          {/* Navigasi Sebelumnya / Play / Berikutnya */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              disabled={epIndex === 0}
              onClick={() => switchEpisode(epIndex - 1)}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-white/10 py-2.5 text-xs font-semibold text-white disabled:opacity-35 active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <button
              onClick={togglePlay}
              className="flex h-10 w-12 items-center justify-center rounded-xl bg-white/15 text-white active:scale-95"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            <button
              disabled={epIndex >= drama.episodes.length - 1}
              onClick={() => switchEpisode(epIndex + 1)}
              className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#F04E83] py-2.5 text-xs font-semibold text-white disabled:opacity-35 active:scale-95"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Overlay Iklan Sela Episode (Khusus Pengguna FREE) */}
        {showingAd && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-between bg-[#171521]/95 p-6 text-center backdrop-blur-md">
            <div className="flex w-full items-center justify-between">
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/80">
                Iklan Sela Episode • Mode FREE
              </span>
              <span className="text-xs font-bold text-[#F04E83]">
                Lanjut dalam {adCountdown}d
              </span>
            </div>

            <div className="my-auto flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F04E83] to-[#8C5CF6]">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-lg font-bold text-white">
                Nonton Maraton Tanpa Jeda Iklan?
              </h4>
              <p className="max-w-xs text-xs leading-relaxed text-white/75">
                Beralih ke <strong>DramaReels Premium</strong> hanya{" "}
                <span className="font-bold text-[#F04E83]">Rp10.000/bulan</span> untuk
                menghilangkan iklan antar-episode.
              </p>
              <button
                onClick={() => {
                  setShowingAd(false);
                  onClose();
                  onUpgradeClick();
                }}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#F04E83]/30"
              >
                <Crown className="h-4 w-4" />
                Coba Simulasi Premium
              </button>
            </div>

            <button
              onClick={finishAd}
              className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/10"
            >
              {adCountdown > 0 ? `Tunggu ${adCountdown} detik...` : "Lewati Iklan Sekarang"}
            </button>
          </div>
        )}

        {/* Drawer Daftar Episode */}
        {showEpisodeList && (
          <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-3xl border-t border-white/15 bg-[#1E1B2B] p-5 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-bold text-white">
                Pilih Episode ({drama.episodes.length})
              </h4>
              <button
                onClick={() => setShowEpisodeList(false)}
                className="rounded-full bg-white/10 p-1.5 text-white/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 max-h-56 overflow-y-auto">
              {drama.episodes.map((ep, idx) => {
                const active = idx === epIndex;
                return (
                  <button
                    key={ep.id}
                    onClick={() => switchEpisode(idx)}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-[#F04E83] bg-[#F04E83]/20 text-white"
                        : "border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
                    }`}
                  >
                    <span className="text-xs font-bold">Ep. {ep.number}</span>
                    <span className="line-clamp-1 text-[10px] text-white/60">
                      {ep.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
