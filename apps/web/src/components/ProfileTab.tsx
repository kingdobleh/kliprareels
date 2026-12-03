"use client";

import { useState } from "react";
import { Bookmark, CheckCircle2, History, LogIn, LogOut, Play } from "lucide-react";
import { Drama } from "@/data/dramas";

export interface WatchHistoryItem {
  dramaId: string;
  episodeNumber: number;
  watchedAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  isPremium: boolean;
}

interface ProfileTabProps {
  user: UserProfile | null;
  dramas: Drama[];
  watchHistory: WatchHistoryItem[];
  favorites: string[];
  onPersistUser: (u: UserProfile | null) => void;
  onSelectDrama: (d: Drama) => void;
  onPlayEpisode: (drama: Drama, episodeIndex: number) => void;
}

export function ProfileTab({
  user,
  dramas,
  watchHistory,
  favorites,
  onPersistUser,
  onSelectDrama,
  onPlayEpisode,
}: ProfileTabProps) {
  const [subTab, setSubTab] = useState<"history" | "library">("history");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isPremium = user?.isPremium ?? false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 6) return;
    onPersistUser({
      name: authMode === "register" && name.trim() ? name.trim() : email.split("@")[0],
      email: email.trim(),
      isPremium: false,
    });
    setPassword("");
  };

  return (
    <div className="space-y-4">
      {!user ? (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-white/10 bg-[#211E2E] p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F04E83]/20 text-[#F04E83]">
              <LogIn className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {authMode === "login" ? "Masuk ke KlipraReels" : "Daftar Akun Baru"}
              </h2>
              <p className="text-xs text-white/60">Simpan riwayat tontonan & status VIP kamu</p>
            </div>
          </div>

          {authMode === "register" && (
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama tampilan"
              className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Kata sandi (min. 6 karakter)"
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white"
          />

          <button type="submit" className="btn-anim w-full rounded-xl bg-[#F04E83] py-2.5 text-xs font-bold text-white">
            {authMode === "login" ? "Masuk Sekarang" : "Buat Akun"}
          </button>

          <button
            type="button"
            onClick={() =>
              onPersistUser({ name: "Penonton Klipra", email: "penonton.klipra@gmail.com", isPremium: false })
            }
            className="btn-anim flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white py-2.5 text-xs font-bold text-[#171521]"
          >
            Lanjutkan dengan Google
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
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#211E2E] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#F04E83] to-[#8C5CF6] text-base font-extrabold text-white">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">{user.name}</h2>
              <p className="text-xs text-white/60">{user.email}</p>
            </div>
          </div>
          <button onClick={() => onPersistUser(null)} className="rounded-xl bg-white/10 p-2 text-white/75">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="space-y-2.5 rounded-2xl border border-[#F04E83]/30 bg-gradient-to-br from-[#211E2E] to-[#171521] p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase text-white/60">Status Langganan</span>
          <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${isPremium ? "bg-[#F04E83] text-white" : "bg-white/10 text-white/80"}`}>
            {isPremium ? "VIP AKTIF" : "PAKET FREE"}
          </span>
        </div>
        <h3 className="text-base font-extrabold text-white">KlipraReels VIP — Rp10.000 / bulan</h3>
        <ul className="space-y-1 text-xs text-white/75">
          <li>• Bebas iklan di sela-sela episode</li>
          <li>• Akses penuh semua drama & dubbing</li>
        </ul>
        <button
          onClick={() => user && onPersistUser({ ...user, isPremium: !user.isPremium })}
          className="btn-anim w-full rounded-xl bg-gradient-to-r from-[#F04E83] to-[#8C5CF6] py-2.5 text-xs font-bold text-white"
        >
          {!user ? "Masuk di Atas untuk VIP" : isPremium ? "Kembali ke Paket FREE" : "Aktifkan Paket VIP"}
        </button>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 rounded-xl border border-white/10 bg-[#211E2E] p-1 text-xs font-bold">
          <button
            onClick={() => setSubTab("history")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 ${subTab === "history" ? "bg-[#F04E83] text-white" : "text-white/65"}`}
          >
            <History className="h-3.5 w-3.5" /> Riwayat ({watchHistory.length})
          </button>
          <button
            onClick={() => setSubTab("library")}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 ${subTab === "library" ? "bg-[#F04E83] text-white" : "text-white/65"}`}
          >
            <Bookmark className="h-3.5 w-3.5" /> Library ({favorites.length})
          </button>
        </div>

        {subTab === "history" && (
          <div className="space-y-2">
            {watchHistory.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#211E2E] p-4 text-center text-xs text-white/55">
                Belum ada riwayat tontonan.
              </p>
            ) : (
              watchHistory.map((item) => {
                const drama = dramas.find((d) => d.id === item.dramaId);
                if (!drama) return null;
                return (
                  <div
                    key={item.dramaId}
                    onClick={() => onPlayEpisode(drama, Math.max(0, item.episodeNumber - 1))}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#211E2E] p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${drama.posterColor}`}>
                        <Play className="h-4 w-4 fill-white text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{drama.title}</p>
                        <p className="text-[11px] text-[#F04E83]">Episode {item.episodeNumber} • {item.watchedAt}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-white/70">Lanjut →</span>
                  </div>
                );
              })
            )}
          </div>
        )}

        {subTab === "library" && (
          <div className="space-y-2">
            {favorites.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#211E2E] p-4 text-center text-xs text-white/55">
                Belum ada drama tersimpan di Library.
              </p>
            ) : (
              favorites.map((id) => {
                const drama = dramas.find((d) => d.id === id);
                if (!drama) return null;
                return (
                  <div
                    key={id}
                    onClick={() => onSelectDrama(drama)}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#211E2E] p-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{drama.title}</p>
                      <p className="text-[11px] text-white/60">{drama.genre} • {drama.episodes.length} Ep</p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-[#F04E83]" />
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
