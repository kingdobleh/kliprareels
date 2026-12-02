"use client";

import { useEffect, useRef, useState } from "react";
import {
  Crown,
  Film,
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
  const [videoError, setVideoError] = useState(false);

  // Penghitung internal sesi (tersembunyi dari pengguna)
  const [watchedCount, setWatchedCount] = useState(0);
  const [autoNextBanner, setAutoNextBanner] = useState<string | null>(null);

  // Overlay iklan sela untuk pengguna FREE
  const [showingAd, setShowingAd] = useState(false);
  const [adCountdown, setAdCountdown] = useState(5);
  const [pendingEpIndex, setPendingEpIndex] = useState<number | null>(null);

  const currentEpisode = drama.episodes[epIndex] ?? drama.episodes[0];

  const activeSubtitle = currentEpisode?.subtitles?.find(
    (cue) => currentTime >= cue.start && currentTime <= cue.end
  );

  useEffect(() => {
    if (!currentEpisode) return;
    setCurrentTime(0);
    setDuration(0);
    setVideoError(false);
    onRecordHistory(drama.id, currentEpisode.number);

    if (!showingAd && videoRef.current && currentEpisode.videoUrl) {
      videoRef.current.currentTime = 0;
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [epIndex, drama.id, showingAd]);

  useEffect(() => {
    if (!autoNextBanner) return;
    const t = setTimeout(() => setAutoNextBanner(null), 2200);
    return () => clearTimeout(t);
  }, [autoNextBanner]);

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
      const nextEp = drama.episodes[pendingEpIndex];
      setEpIndex(pendingEpIndex);
      setPendingEpIndex(null);
      if (nextEp) {
        setAutoNextBanner(`Memutar Ep. ${nextEp.number}...`);
      }
    }
  };

  const switchEpisode = (targetIndex: number, isAutoAdvance = false) => {
    if (targetIndex < 0 || targetIndex >= drama.episodes.length) return;
    setShowEpisodeList(false);

    if (targetIndex !== epIndex) {
      const nextWatched = watchedCount + 1;
      setWatchedCount(nextWatched);

      if (!isPremium && nextWatched % 3 === 0) {
        if (videoRef.current) videoRef.current.pause();
        setIsPlaying(false);
        setPendingEpIndex(targetIndex);
        setAdCountdown(5);
        setShowingAd(true);
        return;
      }
    }

    setEpIndex(targetIndex);
    if (isAutoAdvance) {
      const nextEp = drama.episodes[targetIndex];
      if (nextEp) {
        setAutoNextBanner(`Memutar Ep. ${nextEp.number}...`);
      }
    }
  };

  const handleEpisodeEnded = () => {
    if (epIndex + 1 < drama.episodes.length) {
      switchEpisode(epIndex + 1, true);
    } else {
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid || videoError) return;
    if (vid.paused) {
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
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
        {/* Video Stream atau Fallback Preview */}
        {currentEpisode?.videoUrl && !videoError ? (
          <video
            ref={videoRef}
            src={currentEpisode.videoUrl}
            className="absolute inset-0 h-full w-full object-cover"
            playsInline
            muted={isMuted}
            onClick={togglePlay}
            onError={() => {
              setVideoError(true);
              setIsPlaying(false);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onEnded={handleEpisodeEnded}
          />
        ) : (
          <div
            onClick={togglePlay}
            className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#251E38] via-[#171521] to-[#12101A] px-6 text-center"
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#F04E83]">
              <Film className="h-7 w-7" />
            </div>
            <p className="text-sm font-semibold text-white">
              Episode {currentEpisode?.number}: {currentEpisode?.title}
            </p>
            <p className="mt-1 max-w-[260px] text-xs text-white/60">
              Video belum tersedia untuk episode ini.
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleEpisodeEnded();
              }}
              className="btn-anim mt-4 rounded-full bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-[#F04E83]/25"
            >
              Simulasi Selesai Episode
            </button>
          </div>
        )}

        {/* Gradasi Atas & Bawah */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/95 via-black/60 to-transparent" />

        {/* Header Player */}
        <div className="relative z-10 flex items-center justify-between p-4">
          <button
            onClick={onClose}
            aria-label="Tutup Pemutar"
            className="btn-anim flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md"
          >
            <X className="h-5 w-5" />
          </button>

          <span className="rounded-full bg-black/50 px-3.5 py-1 text-xs font-semibold text-white/90 backdrop-blur-md">
            Ep. {currentEpisode?.number} / {drama.episodes.length}
          </span>

          <button
            onClick={toggleMute}
            aria-label="Suara"
            className="btn-anim flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5 text-[#F04E83]" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Toast Notifikasi Auto-Next */}
        {autoNextBanner && (
          <div className="relative z-10 mx-auto -mt-2 rounded-full border border-white/15 bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md">
            {autoNextBanner}
          </div>
        )}

        {/* Kontrol Bawah & Subtitle */}
        <div className="relative z-10 flex flex-col gap-3 px-4 pb-6 pt-4">
          {/* Subtitle Bahasa Indonesia */}
          <div className="flex min-h-[52px] items-end justify-center px-2 text-center">
            {activeSubtitle && (
              <span className="rounded-lg bg-black/75 px-3.5 py-1.5 text-sm font-medium leading-snug text-[#F7F5FA] shadow-md backdrop-blur-sm">
                {activeSubtitle.text}
              </span>
            )}
          </div>

          {/* Info Episode & Tombol Daftar Episode */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-white/70">{drama.genre}</p>
              <h3 className="truncate text-sm font-semibold text-white">
                Ep. {currentEpisode?.number}: {currentEpisode?.title}
              </h3>
            </div>
            <button
              onClick={() => setShowEpisodeList(true)}
              className="btn-anim flex shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md"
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

          {/* Kontrol Play/Pause Tunggal */}
          <div className="flex items-center justify-center pt-1">
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? "Jeda" : "Putar"}
              className="btn-anim flex h-11 w-16 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Overlay Iklan Sela (Khusus Pengguna FREE) */}
        {showingAd && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-between bg-[#171521]/95 p-6 text-center backdrop-blur-md">
            <div className="flex w-full items-center justify-between">
              <span className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/80">
                Iklan • Mode FREE
              </span>
              <span className="text-xs font-bold text-[#F04E83]">
                {adCountdown}d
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
                <span className="font-bold text-[#F04E83]">Rp19.000/bulan</span>{" "}
                untuk menikmati maraton drama tanpa jeda iklan.
              </p>
              <button
                onClick={() => {
                  setShowingAd(false);
                  onClose();
                  onUpgradeClick();
                }}
                className="btn-anim flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#F04E83]/30"
              >
                <Crown className="h-4 w-4" />
                Coba Simulasi Premium
              </button>
            </div>

            <button
              disabled={adCountdown > 0}
              onClick={finishAd}
              className="btn-anim w-full rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-semibold text-white/90 hover:bg-white/10 disabled:opacity-50"
            >
              {adCountdown > 0
                ? `Tunggu ${adCountdown} detik...`
                : "Lanjut Menonton"}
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
            <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto">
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
