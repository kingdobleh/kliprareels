"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookmarkCheck,
  Compass,
  Crown,
  Flame,
  History,
  Home,
  LogIn,
  LogOut,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { VerticalPlayer } from "@/components/VerticalPlayer";
import { AdminDashboard } from "@/components/AdminDashboard";
import { Drama, INITIAL_DRAMAS } from "@/data/dramas";

type TabType = "home" | "discover" | "trending" | "library" | "profile" | "admin";

interface WatchHistoryItem {
  dramaId: string;
  episodeNumber: number;
  watchedAt: string;
}

interface DemoUser {
  name: string;
  email: string;
  isPremium: boolean;
}

const STORAGE_DRAMAS_KEY = "kliprareels_dramas_v1";
const STORAGE_HISTORY_KEY = "kliprareels_history_v1";
const STORAGE_USER_KEY = "kliprareels_user_v1";

export default function KlipraReelsApp() {
  useEffect(() => { const t = setTimeout(() => setIsLoading(false), 450); return () => clearTimeout(t); }, []);
  const [activeTab, setActiveTab] = useState<TabType>("home");
  const [isLoading, setIsLoading] = useState(true);
  const [dramas, setDramas] = useState<Drama[]>(INITIAL_DRAMAS);
  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [user, setUser] = useState<DemoUser | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDrama, setSelectedDrama] = useState<Drama | null>(null);
  const [playingState, setPlayingState] = useState<{
    drama: Drama;
    episodeIndex: number;
  } | null>(null);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");

  useEffect(() => {
    try {
      const savedDramas = localStorage.getItem(STORAGE_DRAMAS_KEY);
      if (savedDramas) setDramas(JSON.parse(savedDramas));
      const savedHistory = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      const savedUser = localStorage.getItem(STORAGE_USER_KEY);
      if (savedUser) setUser(JSON.parse(savedUser));
    } catch {}
  }, []);

  const persistDramas = (updated: Drama[]) => {
    setDramas(updated);
    localStorage.setItem(STORAGE_DRAMAS_KEY, JSON.stringify(updated));
  };

  const persistUser = (updated: DemoUser | null) => {
    setUser(updated);
    if (updated) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  };

  const handleRecordHistory = (dramaId: string, episodeNumber: number) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.dramaId !== dramaId);
      const next: WatchHistoryItem[] = [
        {
          dramaId,
          episodeNumber,
          watchedAt: new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...filtered,
      ];
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(next));
      return next;
    });
  };

  const publishedDramas = useMemo(
    () => dramas.filter((d) => d.published),
    [dramas]
  );

  const filteredDramas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return publishedDramas;
    return publishedDramas.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.genre.toLowerCase().includes(q) ||
        d.synopsis.toLowerCase().includes(q)
    );
  }, [publishedDramas, searchQuery]);

  const trendingDramas = useMemo(
    () => publishedDramas.filter((d) => d.isTrending),
    [publishedDramas]
  );

  const isPremium = user?.isPremium ?? false;

  const handleAddDrama = (newDrama: Drama) => {
    persistDramas([newDrama, ...dramas]);
  };

  const handleTogglePublish = (dramaId: string) => {
    persistDramas(
      dramas.map((d) =>
        d.id === dramaId ? { ...d, published: !d.published } : d
      )
    );
  };

  const handleDeleteDrama = (dramaId: string) => {
    persistDramas(dramas.filter((d) => d.id !== dramaId));
  };

  const handleAddEpisode = (
    dramaId: string,
    title: string,
    videoUrl: string,
    subtitleText: string
  ) => {
    persistDramas(
      dramas.map((d) => {
        if (d.id !== dramaId) return d;
        const nextNum = d.episodes.length + 1;
        return {
          ...d,
          episodes: [
            ...d.episodes,
            {
              id: `ep-${nextNum}-${Date.now()}`,
              number: nextNum,
              title,
              durationSec: 15,
              videoUrl,
              subtitles: [{ start: 0, end: 15, text: subtitleText }],
            },
          ],
        };
      })
    );
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim()) return;
    const displayName =
      authMode === "register" && authName.trim()
        ? authName.trim()
        : authEmail.split("@")[0];

    persistUser({
      name: displayName,
      email: authEmail.trim(),
      isPremium: false,
    });
    setAuthName("");
    setAuthEmail("");
  };

  const toggleDemoPremium = () => {
    if (!user) {
      setActiveTab("profile");
      return;
    }
    persistUser({ ...user, isPremium: !user.isPremium });
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-[#171521] text-[#F7F5FA] shadow-2xl">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#171521]/90 px-4 py-3 backdrop-blur-md">
        <button onClick={() => setActiveTab("home")} className="text-left">
          <Logo />
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              isPremium
                ? "bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] text-white"
                : "border border-white/15 bg-white/5 text-white/80"
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            {isPremium ? "PREMIUM" : "FREE"}
          </button>
          <button
            onClick={() => setActiveTab(activeTab === "admin" ? "home" : "admin")}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              activeTab === "admin"
                ? "bg-[#8C5CF6] text-white"
                : "bg-white/10 text-white/80 hover:bg-white/15"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-24">
        {activeTab === "home" && (
          <div className="space-y-6">
            {publishedDramas[0] && (
              <div
                onClick={() => setSelectedDrama(publishedDramas[0])}
                className={`relative cursor-pointer overflow-hidden rounded-3xl bg-gradient-to-br ${publishedDramas[0].posterColor} p-5 shadow-xl`}
              >
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  <Sparkles className="h-3 w-3 text-[#F04E83]" />
                  Pilihan Utama • 9:16 Vertikal
                </span>
                <h1 className="mt-3 text-xl font-extrabold leading-tight text-white">
                  {publishedDramas[0].title}
                </h1>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/85">
                  {publishedDramas[0].synopsis}
                </p>
                <div className="mt-4 flex items-center gap-2.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlayingState({ drama: publishedDramas[0], episodeIndex: 0 });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#171521] shadow-md active:scale-95"
                  >
                    <Play className="h-3.5 w-3.5 fill-[#171521]" />
                    Tonton Ep. 1
                  </button>
                  <span className="text-xs font-medium text-white/80">
                    {publishedDramas[0].episodes.length} Episode • Sub Indo
                  </span>
                </div>
              </div>
            )}

            {history.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <History className="h-4 w-4 text-[#F04E83]" />
                    Lanjutkan Menonton
                  </h2>
                  <button onClick={() => setActiveTab("library")} className="text-xs font-semibold text-[#F04E83]">
                    Semua
                  </button>
                </div>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {history.slice(0, 4).map((item) => {
                    const drama = publishedDramas.find((d) => d.id === item.dramaId);
                    if (!drama) return null;
                    return (
                      <button
                        key={item.dramaId}
                        onClick={() => setPlayingState({ drama, episodeIndex: Math.max(0, item.episodeNumber - 1) })}
                        className="flex min-w-[200px] items-center gap-3 card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-2.5 text-left"
                      >
                        <div className={`flex h-12 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${drama.posterColor}`}>
                          <Play className="h-4 w-4 fill-white text-white" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">{drama.title}</p>
                          <p className="text-[11px] font-semibold text-[#F04E83]">Episode {item.episodeNumber}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">Katalog Drama Pendek</h2>
                <span className="text-xs text-white/50">{publishedDramas.length} Judul</span>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                {isLoading ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-white/10 bg-[#211E2E]">
                  <div className="skeleton-shimmer aspect-[9/13] w-full" />
                  <div className="space-y-2 p-2.5">
                    <div className="skeleton-shimmer h-3 w-3/4 rounded" />
                    <div className="skeleton-shimmer h-2.5 w-full rounded" />
                  </div>
                </div>
              )) : publishedDramas.map((drama) => (
                  <div
                    key={drama.id}
                    onClick={() => setSelectedDrama(drama)}
                    className="cursor-pointer overflow-hidden card-hover rounded-2xl border border-white/10 bg-[#211E2E]"
                  >
                    <div className={`flex aspect-[9/13] w-full flex-col justify-between bg-gradient-to-br ${drama.posterColor} p-3`}>
                      <div className="flex items-center justify-between">
                        {drama.isTrending ? (
                          <span className="rounded-md bg-[#F04E83] px-2 py-0.5 text-[10px] font-bold text-white">TOP</span>
                        ) : <span />}
                        <span className="rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {drama.episodes.length} Ep
                        </span>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-white/80">{drama.genre}</p>
                        <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-white">{drama.title}</h3>
                      </div>
                    </div>
                    <div className="p-2.5">
                      <p className="line-clamp-2 text-[11px] leading-relaxed text-white/65">{drama.synopsis}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "discover" && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white">Jelajahi Drama</h2>
            <div className="relative">
              <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/45" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul, genre, atau kata kunci..."
                className="w-full card-hover rounded-2xl border border-white/10 bg-[#211E2E] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-white/40 focus:border-[#F04E83] focus:outline-none"
              />
            </div>
            <div className="space-y-3">
              {filteredDramas.map((drama) => (
                <div
                  key={drama.id}
                  onClick={() => setSelectedDrama(drama)}
                  className="flex cursor-pointer gap-3.5 card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-3"
                >
                  <div className={`flex aspect-[9/13] w-20 shrink-0 items-end rounded-xl bg-gradient-to-br ${drama.posterColor} p-2`}>
                    <span className="rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-white">{drama.episodes.length} Ep</span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-[#F04E83]">{drama.genre}</span>
                      <h3 className="text-sm font-bold text-white">{drama.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-white/65">{drama.synopsis}</p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#8C5CF6]">Lihat Detail →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "trending" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#F04E83]" />
              <h2 className="text-base font-bold text-white">Sedang Trending</h2>
            </div>
            <div className="space-y-3">
              {trendingDramas.map((drama, index) => (
                <div
                  key={drama.id}
                  onClick={() => setSelectedDrama(drama)}
                  className="flex cursor-pointer items-center gap-3.5 card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F04E83] to-[#8C5CF6] text-sm font-black text-white">
                    #{index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-white">{drama.title}</h3>
                    <p className="text-xs text-white/60">{drama.genre} • {drama.episodes.length} Episode</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlayingState({ drama, episodeIndex: 0 });
                    }}
                    className="rounded-full bg-[#F04E83] p-2.5 text-white"
                  >
                    <Play className="h-4 w-4 fill-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookmarkCheck className="h-5 w-5 text-[#8C5CF6]" />
              <h2 className="text-base font-bold text-white">Riwayat Tontonan</h2>
            </div>
            {history.length === 0 ? (
              <div className="card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-6 text-center text-xs text-white/65">
                Belum ada episode yang ditonton. Mulai tonton dari tab Home!
              </div>
            ) : (
              <div className="space-y-2.5">
                {history.map((item) => {
                  const drama = dramas.find((d) => d.id === item.dramaId);
                  if (!drama) return null;
                  return (
                    <div key={item.dramaId} className="flex items-center justify-between card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-3.5">
                      <div>
                        <h3 className="text-sm font-bold text-white">{drama.title}</h3>
                        <p className="text-xs text-[#F04E83]">Episode {item.episodeNumber} • <span className="text-white/50">{item.watchedAt}</span></p>
                      </div>
                      <button
                        onClick={() => setPlayingState({ drama, episodeIndex: Math.max(0, item.episodeNumber - 1) })}
                        className="rounded-xl bg-[#F04E83] px-3 py-2 text-xs font-bold text-white"
                      >
                        Lanjut
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-5">
            {!user ? (
              <form onSubmit={handleAuthSubmit} className="space-y-3.5 card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F04E83]/20 text-[#F04E83]">
                    <LogIn className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      {authMode === "login" ? "Masuk ke KlipraReels" : "Daftar Akun Baru"}
                    </h2>
                    <p className="text-xs text-white/60">Prototipe lokal (siap ke Supabase)</p>
                  </div>
                </div>
                {authMode === "register" && (
                  <input
                    type="text"
                    required
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Nama tampilan"
                    className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white"
                  />
                )}
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white"
                />
                <button type="submit" className="btn-anim w-full rounded-xl bg-[#F04E83] py-2.5 text-xs font-bold text-white">
                  {authMode === "login" ? "Masuk Sekarang" : "Buat Akun"}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
                  className="w-full text-center text-xs text-white/65 underline"
                >
                  {authMode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between card-hover rounded-2xl border border-white/10 bg-[#211E2E] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#F04E83] to-[#8C5CF6] text-base font-extrabold text-white">
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">{user.name}</h2>
                    <p className="text-xs text-white/60">{user.email}</p>
                  </div>
                </div>
                <button onClick={() => persistUser(null)} className="rounded-xl bg-white/10 p-2 text-white/75">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="space-y-3 rounded-2xl border border-[#F04E83]/30 bg-gradient-to-br from-[#211E2E] to-[#171521] p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-white/60">Status Langganan</span>
                <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${isPremium ? "bg-[#F04E83] text-white" : "bg-white/10 text-white/80"}`}>
                  {isPremium ? "PREMIUM AKTIF" : "PAKET FREE"}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-white">DramaReels Premium — Rp10.000 / bulan</h3>
              <ul className="space-y-1 text-xs text-white/75">
                <li>• Bebas iklan di sela-sela episode</li>
                <li>• Akses penuh katalog drama tersedia</li>
                <li>• Perpanjangan bulanan (bisa berhenti kapan saja)</li>
              </ul>
              <button
                onClick={toggleDemoPremium}
                className="btn-anim w-full rounded-xl bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] py-2.5 text-xs font-bold text-white"
              >
                {!user
                  ? "Masuk untuk Uji Simulasi Premium"
                  : isPremium
                  ? "Kembalikan ke Mode FREE (Uji Iklan)"
                  : "Aktifkan Simulasi PREMIUM (Tanpa Iklan)"}
              </button>
            </div>
          </div>
        )}

        {activeTab === "admin" && (
          <AdminDashboard
            dramas={dramas}
            onAddDrama={handleAddDrama}
            onTogglePublish={handleTogglePublish}
            onDeleteDrama={handleDeleteDrama}
            onAddEpisode={handleAddEpisode}
          />
        )}
      </main>

      <nav className="fixed bottom-0 z-30 w-full max-w-md border-t border-white/10 bg-[#171521]/95 px-2 py-2 backdrop-blur-md">
        <div className="grid grid-cols-5">
          {[
            { id: "home", label: "Home", icon: Home },
            { id: "discover", label: "Discover", icon: Compass },
            { id: "trending", label: "Trending", icon: Flame },
            { id: "library", label: "Library", icon: BookmarkCheck },
            { id: "profile", label: "Profile", icon: User },
          ].map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id as TabType)}
                className={`flex flex-col items-center gap-1 py-1 text-[10px] font-semibold ${active ? "text-[#F04E83]" : "text-white/55"}`}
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
              <button onClick={() => setSelectedDrama(null)} className="rounded-full bg-white/10 p-2 text-white/80">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-white/75">{selectedDrama.synopsis}</p>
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
                    <p className="text-xs font-bold text-white">Episode {ep.number}: {ep.title}</p>
                    <p className="text-[11px] text-white/50">Durasi uji: {ep.durationSec} detik</p>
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
    </div>
  );
}
