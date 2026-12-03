"use client";

import { useState } from "react";
import { Heart, Play, Tv, Volume2, VolumeX } from "lucide-react";
import { Drama } from "@/data/dramas";

interface ForYouFeedProps {
  dramas: Drama[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onWatchFull: (drama: Drama) => void;
  onOpenEpisodes: (drama: Drama) => void;
}

export function ForYouFeed({
  dramas,
  favorites,
  onToggleFavorite,
  onWatchFull,
  onOpenEpisodes,
}: ForYouFeedProps) {
  const [muted, setMuted] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div
      onScroll={(e) => {
        const el = e.currentTarget;
        const idx = Math.round(el.scrollTop / el.clientHeight);
        if (idx !== activeIndex) setActiveIndex(idx);
      }}
      className="relative h-[calc(100vh-64px)] w-full snap-y snap-mandatory overflow-y-scroll bg-black"
    >
      {dramas.map((drama, idx) => {
        const ep = drama.episodes[0];
        const isFav = favorites.includes(drama.id);
        return (
          <section
            key={drama.id}
            className="relative flex h-[calc(100vh-64px)] w-full snap-start flex-col justify-between overflow-hidden bg-[#171521]"
          >
            {ep?.videoUrl ? (
              <video
                src={ep.videoUrl}
                className="absolute inset-0 h-full w-full object-cover"
                autoPlay={idx === activeIndex}
                loop
                muted={muted}
                playsInline
              />
            ) : (
              <div className={`absolute inset-0 bg-gradient-to-br ${drama.posterColor} opacity-85`} />
            )}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/95" />

            <div className="relative z-10 flex items-center justify-between px-4 pt-4">
              <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                Untukmu • Cuplikan Ep. 1
              </span>
              <button
                onClick={() => setMuted(!muted)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md"
              >
                {muted ? <VolumeX className="h-4 w-4 text-[#F04E83]" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-3 px-4 pb-6">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-[#F04E83] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    {drama.genre}
                  </span>
                  {drama.isDubbing && (
                    <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Dubbing Indo
                    </span>
                  )}
                  {drama.isMandarin && (
                    <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Mandarin
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-extrabold text-white">{drama.title}</h2>
                <p className="line-clamp-2 text-xs text-white/80">{drama.synopsis}</p>
                <button
                  onClick={() => onWatchFull(drama)}
                  className="btn-anim flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] py-3 text-xs font-extrabold text-white shadow-lg shadow-[#F04E83]/30"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Tonton Full Episode ({drama.episodes.length} Ep)
                </button>
              </div>

              <div className="flex flex-col items-center gap-4 pb-1">
                <button onClick={() => onToggleFavorite(drama.id)} className="flex flex-col items-center gap-1">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-md">
                    <Heart className={`h-5 w-5 ${isFav ? "fill-[#F04E83] text-[#F04E83]" : "text-white"}`} />
                  </div>
                  <span className="text-[10px] font-semibold text-white/85">
                    {isFav ? "Tersimpan" : "Simpan"}
                  </span>
                </button>
                <button onClick={() => onOpenEpisodes(drama)} className="flex flex-col items-center gap-1">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-md">
                    <Tv className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-[10px] font-semibold text-white/85">Episode</span>
                </button>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
