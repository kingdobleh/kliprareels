"use client";

import { useEffect, useMemo, useState } from "react";
import { Bookmark, Coins, Crown, Flame, Gift, Home, Play, Search, Sparkles, User, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import LoginScreen from "@/components/LoginScreen";
import { supabase } from "@/lib/supabase";
import { VerticalPlayer } from "@/components/VerticalPlayer";
import { AdminDashboard } from "@/components/AdminDashboard";
import { ForYouFeed } from "@/components/ForYouFeed";
import { RewardsTab } from "@/components/RewardsTab";
import { ProfileTab, UserProfile, WatchHistoryItem } from "@/components/ProfileTab";
import { Drama, INITIAL_DRAMAS } from "@/data/dramas";

type TabType = "foryou" | "home" | "rewards" | "profile" | "admin";
type HomeCategory = "all" | "dubbing" | "ranking" | "mandarin";

export default function KlipraReelsApp() {
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [authReady, setAuthReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [homeCategory, setHomeCategory] = useState<HomeCategory>("all");
  const [rankingPeriod, setRankingPeriod] = useState<"daily" | "weekly">("daily");

  const [dramas, setDramas] = useState<Drama[]>(INITIAL_DRAMAS);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [points, setPoints] = useState<number>(0);
  const [checkedInToday, setCheckedInToday] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDrama, setSelectedDrama] = useState<Drama | null>(null);
  const [playingState, setPlayingState] = useState<{ drama: Drama; episodeIndex: number } | null>(null);
  const [logoTapCount, setLogoTapCount] = useState(0);

  const [watchSeconds, setWatchSeconds] = useState<number>(0);
  const [wheelHidden, setWheelHidden] = useState<boolean>(false);
  const isWatchingDrama = activeTab === "foryou" || playingState !== null;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        localStorage.setItem("klipra_logged_in", "1");
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(localStorage.getItem("klipra_logged_in") === "1");
      }
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        localStorage.setItem("klipra_logged_in", "1");
        setIsLoggedIn(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const todayKey = new Date().toLocaleDateString("en-CA");
    const savedDate = localStorage.getItem("klipra_watch_date");
    if (savedDate !== todayKey) {
      localStorage.setItem("klipra_watch_date", todayKey);
      localStorage.setItem("klipra_watch_seconds", "0");
      setWatchSeconds(0);
    } else {
      setWatchSeconds(Number(localStorage.getItem("klipra_watch_seconds") || "0"));
    }
  }, []);

  useEffect(() => {
    if (!isWatchingDrama) return;
    const timer = setInterval(() => {
      const todayKey = new Date().toLocaleDateString("en-CA");
      const savedDate = localStorage.getItem("klipra_watch_date");
      setWatchSeconds((prev) => {
        const base = savedDate !== todayKey ? 0 : prev;
        const next = base + 1;
        localStorage.setItem("klipra_watch_date", todayKey);
        localStorage.setItem("klipra_watch_seconds", String(next));
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isWatchingDrama]);


  useEffect(() => {
    try {
      const d = localStorage.getItem("kliprareels_dramas_v1");
      if (d) setDramas(JSON.parse(d));
      const h = localStorage.getItem("kliprareels_history_v1");
      if (h) setWatchHistory(JSON.parse(h));
      const f = localStorage.getItem("kliprareels_favorites_v1");
      if (f) setFavorites(JSON.parse(f));
      const u = localStorage.getItem("kliprareels_user_v1");
      if (u) setUser(JSON.parse(u));
      const p = localStorage.getItem("kliprareels_points_v1");
      if (p) setPoints(Number(p));
    } catch {}
  }, []);

  const persistDramas = (next: Drama[]) => {
    setDramas(next);
    localStorage.setItem("kliprareels_dramas_v1", JSON.stringify(next));
  };

  const persistUser = (next: UserProfile | null) => {
    setUser(next);
    if (next) localStorage.setItem("kliprareels_user_v1", JSON.stringify(next));
    else localStorage.removeItem("kliprareels_user_v1");
  };

  const toggleFavorite = (dramaId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(dramaId) ? prev.filter((id) => id !== dramaId) : [dramaId, ...prev];
      localStorage.setItem("kliprareels_favorites_v1", JSON.stringify(next));
      return next;
    });
  };

  const handleRecordHistory = (dramaId: string, episodeNumber: number) => {
    setWatchHistory((prev) => {
      const next: WatchHistoryItem[] = [
        {
          dramaId,
          episodeNumber,
          watchedAt: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.filter((item) => item.dramaId !== dramaId),
      ];
      localStorage.setItem("kliprareels_history_v1", JSON.stringify(next));
      return next;
    });
  };

  const publishedDramas = useMemo(() => dramas.filter((d) => d.published), [dramas]);

  const filteredHomeDramas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = publishedDramas.filter(
      (d) => !q || d.title.toLowerCase().includes(q) || d.genre.toLowerCase().includes(q)
    );
    if (homeCategory === "dubbing") list = list.filter((d) => d.isDubbing);
    if (homeCategory === "mandarin") list = list.filter((d) => d.isMandarin);
    if (homeCategory === "ranking") {
      list = [...list].sort((a, b) => {
        const va = rankingPeriod === "daily" ? (a.dailyViews ?? 50000) : (a.weeklyViews ?? 250000);
        const vb = rankingPeriod === "daily" ? (b.dailyViews ?? 50000) : (b.weeklyViews ?? 250000);
        return vb - va;
      });
    }
    return list;
  }, [publishedDramas, searchQuery, homeCategory, rankingPeriod]);

  const isPremium = user?.isPremium ?? false;

  const handleLogoTap = () => {
    const next = logoTapCount + 1;
    if (next >= 5) {
      setLogoTapCount(0);
      setActiveTab("admin");
    } else {
      setLogoTapCount(next);
      setActiveTab("home");
    }
  };

  if (!authReady) return <div className="min-h-screen bg-[#110F18]" />;
  if (!isLoggedIn) {
    return (
      <LoginScreen
        onSuccess={() => {
          setIsLoggedIn(true);
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-[#171521] text-[#F7F5FA] shadow-2xl">
      {activeTab !== "foryou" && (
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#171521]/95 px-4 py-3 backdrop-blur-md">
          <button onClick={handleLogoTap} className="text-left">
            <Logo />
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab("rewards")}
              className="flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-300"
            >
              <Coins className="h-3.5 w-3.5" /> {points}
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isPremium
                  ? "bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] text-white"
                  : "border border-white/15 bg-white/5 text-white/80"
              }`}
            >
              <Crown className="h-3.5 w-3.5" /> {isPremium ? "VIP" : "FREE"}
            </button>
          </div>
        </header>
      )}

      {activeTab === "foryou" && (
        <ForYouFeed
          dramas={publishedDramas}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onWatchFull={(drama) => setPlayingState({ drama, episodeIndex: 0 })}
          onOpenEpisodes={(drama) => setSelectedDrama(drama)}
        />
      )}

      {activeTab !== "foryou" && (
        <main className="flex-1 px-4 pt-3 pb-24">
          {activeTab === "home" && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/45" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul drama, CEO, romansa..."
                  className="w-full rounded-2xl border border-white/10 bg-[#211E2E] py-2.5 pr-9 pl-10 text-xs text-white placeholder:text-white/45 focus:border-[#F04E83] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-white/50"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {[
                  { id: "all", label: "Semua" },
                  { id: "dubbing", label: "Pilihan Dubbing" },
                  { id: "ranking", label: "Peringkat" },
                  { id: "mandarin", label: "Versi Mandarin" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setHomeCategory(cat.id as HomeCategory)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      homeCategory === cat.id
                        ? "bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] text-white"
                        : "border border-white/10 bg-[#211E2E] text-white/75"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {homeCategory === "ranking" && (
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#211E2E] px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#F04E83]">
                    <Flame className="h-4 w-4" /> Paling Banyak Ditonton
                  </span>
                  <div className="flex rounded-lg bg-[#171521] p-0.5 text-[11px] font-bold">
                    <button
                      onClick={() => setRankingPeriod("daily")}
                      className={`rounded-md px-2.5 py-1 ${rankingPeriod === "daily" ? "bg-[#F04E83] text-white" : "text-white/60"}`}
                    >
                      Harian
                    </button>
                    <button
                      onClick={() => setRankingPeriod("weekly")}
                      className={`rounded-md px-2.5 py-1 ${rankingPeriod === "weekly" ? "bg-[#F04E83] text-white" : "text-white/60"}`}
                    >
                      Mingguan
                    </button>
                  </div>
                </div>
              )}

              {homeCategory === "all" && !searchQuery && publishedDramas[0] && (
                <div
                  onClick={() => setSelectedDrama(publishedDramas[0])}
                  className={`cursor-pointer rounded-3xl bg-gradient-to-br ${publishedDramas[0].posterColor} p-5 shadow-xl`}
                >
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-3 py-1 text-[10px] font-bold uppercase text-white">
                    <Sparkles className="h-3 w-3 text-[#F04E83]" /> Pilihan Utama • 9:16
                  </span>
                  <h1 className="mt-3 text-xl font-extrabold text-white">{publishedDramas[0].title}</h1>
                  <p className="mt-1.5 line-clamp-2 text-xs text-white/85">{publishedDramas[0].synopsis}</p>
                  <div className="mt-4 flex items-center gap-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlayingState({ drama: publishedDramas[0], episodeIndex: 0 });
                      }}
                      className="btn-anim flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#171521]"
                    >
                      <Play className="h-3.5 w-3.5 fill-[#171521]" /> Tonton Ep. 1
                    </button>
                    <span className="text-xs font-semibold text-white/90">
                      {publishedDramas[0].episodes.length} Episode
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-white">
                    {homeCategory === "all" && "Katalog Drama Pendek"}
                    {homeCategory === "dubbing" && "Drama Pilihan Dubbing"}
                    {homeCategory === "ranking" && `Top Peringkat ${rankingPeriod === "daily" ? "Harian" : "Mingguan"}`}
                    {homeCategory === "mandarin" && "Koleksi Versi Mandarin"}
                  </h2>
                  <span className="text-xs text-white/50">{filteredHomeDramas.length} Judul</span>
                </div>

                {filteredHomeDramas.length === 0 ? (
                  <p className="rounded-2xl border border-white/10 bg-[#211E2E] p-6 text-center text-xs text-white/60">
                    Belum ada drama pada kategori ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {filteredHomeDramas.map((drama, idx) => (
                      <div
                        key={drama.id}
                        onClick={() => setSelectedDrama(drama)}
                        className="cursor-pointer overflow-hidden rounded-2xl border border-white/10 bg-[#211E2E]"
                      >
                        <div className={`flex aspect-[9/13] flex-col justify-between bg-gradient-to-br ${drama.posterColor} p-3`}>
                          <div className="flex items-center justify-between">
                            <span className="rounded-md bg-[#F04E83] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              {homeCategory === "ranking" ? `#${idx + 1}` : "TOP"}
                            </span>
                            <span className="rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-white">
                              {drama.episodes.length} Ep
                            </span>
                          </div>
                          <div>
                            {drama.isDubbing && (
                              <span className="mb-1 inline-block rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                                DUBBING
                              </span>
                            )}
                            <p className="text-[11px] font-medium text-white/85">{drama.genre}</p>
                          </div>
                        </div>
                        <div className="p-2.5">
                          <h3 className="line-clamp-1 text-xs font-bold text-white">{drama.title}</h3>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "rewards" && (
            <RewardsTab
              points={points}
              onAddPoints={(amt: number) => { const next = Math.max(0, points + amt); setPoints(next);  }}
              checkedInToday={checkedInToday}
              watchedCount={watchHistory.length}
              onClaimDaily={() => setCheckedInToday(true)}
              onGoWatch={() => setActiveTab("foryou")}
            />
          )}

          {activeTab === "profile" && (
            <ProfileTab
              user={user}
              dramas={dramas}
              watchHistory={watchHistory}
              favorites={favorites}
              onPersistUser={persistUser}
              onSelectDrama={setSelectedDrama}
              onPlayEpisode={(drama, episodeIndex) => setPlayingState({ drama, episodeIndex })}
            />
          )}

          {activeTab === "admin" && (
            <AdminDashboard
              dramas={dramas}
              onAddDrama={(d) => persistDramas([d, ...dramas])}
              onTogglePublish={(id) =>
                persistDramas(dramas.map((d) => (d.id === id ? { ...d, published: !d.published } : d)))
              }
              onDeleteDrama={(id) => persistDramas(dramas.filter((d) => d.id !== id))}
              onAddEpisode={(dramaId, title, videoUrl, subtitleText) =>
                persistDramas(
                  dramas.map((d) =>
                    d.id !== dramaId
                      ? d
                      : {
                          ...d,
                          episodes: [
                            ...d.episodes,
                            {
                              id: `ep-${d.episodes.length + 1}-${Date.now()}`,
                              number: d.episodes.length + 1,
                              title,
                              durationSec: 75,
                              videoUrl,
                              subtitles: [{ start: 0, end: 15, text: subtitleText }],
                            },
                          ],
                        }
                  )
                )
              }
            />
          )}
        </main>
      )}

      <nav className="fixed bottom-0 z-30 w-full max-w-md border-t border-white/10 bg-[#171521]/95 px-2 py-2 backdrop-blur-md">
        <div className="grid grid-cols-4">
          {[
            { id: "foryou", label: "Untukmu", icon: Flame },
            { id: "home", label: "Beranda", icon: Home },
            { id: "rewards", label: "Hadiah", icon: Gift },
            { id: "profile", label: "Profil", icon: User },
          ].map((nav) => {
            const Icon = nav.icon;
            return (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id as TabType)}
                className={`flex flex-col items-center gap-1 py-1 text-[10px] font-bold ${
                  activeTab === nav.id ? "text-[#F04E83]" : "text-white/55"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {selectedDrama && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/80 sm:items-center">
          <div className="w-full max-w-md rounded-t-3xl border border-white/15 bg-[#1E1B2B] p-5 sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-semibold text-[#F04E83]">{selectedDrama.genre}</span>
                <h2 className="text-lg font-extrabold text-white">{selectedDrama.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleFavorite(selectedDrama.id)}
                  className="rounded-full bg-white/10 p-2 text-white"
                >
                  <Bookmark
                    className={`h-4 w-4 ${
                      favorites.includes(selectedDrama.id) ? "fill-[#F04E83] text-[#F04E83]" : "text-white/80"
                    }`}
                  />
                </button>
                <button onClick={() => setSelectedDrama(null)} className="rounded-full bg-white/10 p-2 text-white/80">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs text-white/75">{selectedDrama.synopsis}</p>
            <div className="mt-4 max-h-52 space-y-2 overflow-y-auto pr-1">
              {selectedDrama.episodes.map((ep, idx) => (
                <button
                  key={ep.id}
                  onClick={() => {
                    const target = selectedDrama;
                    setSelectedDrama(null);
                    setPlayingState({ drama: target, episodeIndex: idx });
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-[#171521] p-3 text-left"
                >
                  <div>
                    <p className="text-xs font-bold text-white">
                      Episode {ep.number}: {ep.title}
                    </p>
                    <p className="text-[11px] text-white/50">Sub Indo • {ep.durationSec} detik</p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F04E83] text-white">
                    <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {playingState && (
        <VerticalPlayer
          drama={playingState.drama}
          initialEpisodeIndex={playingState.episodeIndex}
          isPremium={isPremium}
          onClose={() => setPlayingState(null)}
          onUpgradeClick={() => setActiveTab("profile")}
          onRecordHistory={handleRecordHistory}
        />
      )}

      {isWatchingDrama && !wheelHidden && (
        <div className="fixed right-3 top-20 z-50 flex flex-col items-center">
          <div className="relative">
            <button
              type="button"
              aria-label="Sembunyikan roda koin"
              onClick={(e) => {
                e.stopPropagation();
                setWheelHidden(true);
              }}
              className="absolute -right-1.5 -top-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-[#171521]/95 text-white/80 shadow hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlayingState(null);
                setActiveTab("rewards");
              }}
              className="group flex flex-col items-center rounded-2xl border border-amber-400/40 bg-[#171521]/90 p-2 shadow-lg shadow-black/50 backdrop-blur-md active:scale-95"
            >
              <div className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-dashed border-amber-400 bg-amber-400/15 animate-[spin_8s_linear_infinite]">
                <Coins className="h-5 w-5 text-amber-300" />
              </div>
              <span className="mt-1 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300">
                {Math.floor(watchSeconds / 60)}m {String(watchSeconds % 60).padStart(2, "0")}s
              </span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
