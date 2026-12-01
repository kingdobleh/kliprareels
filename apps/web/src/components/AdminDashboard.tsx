"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Film,
  Plus,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Drama } from "@/data/dramas";

interface AdminDashboardProps {
  dramas: Drama[];
  onAddDrama: (drama: Drama) => void;
  onTogglePublish: (dramaId: string) => void;
  onDeleteDrama: (dramaId: string) => void;
  onAddEpisode: (
    dramaId: string,
    title: string,
    videoUrl: string,
    subtitleText: string
  ) => void;
}

const POSTER_THEMES = [
  { label: "Drama Pink", value: "from-[#F04E83] via-[#8C5CF6] to-[#171521]" },
  { label: "Royal Violet", value: "from-[#8C5CF6] via-[#3B2667] to-[#171521]" },
  { label: "Crimson Night", value: "from-[#E11D48] via-[#4C0519] to-[#171521]" },
];

export function AdminDashboard({
  dramas,
  onAddDrama,
  onTogglePublish,
  onDeleteDrama,
  onAddEpisode,
}: AdminDashboardProps) {
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("Romansa • Drama");
  const [synopsis, setSynopsis] = useState("");
  const [posterColor, setPosterColor] = useState(POSTER_THEMES[0].value);
  const [isTrending, setIsTrending] = useState(false);

  const [selectedDramaId, setSelectedDramaId] = useState(dramas[0]?.id ?? "");
  const [epTitle, setEpTitle] = useState("");
  const [epVideoUrl, setEpVideoUrl] = useState(
    "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
  );
  const [epSubtitle, setEpSubtitle] = useState("");
  const [notice, setNotice] = useState("");

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3000);
  };

  const handleCreateDrama = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !synopsis.trim()) return;

    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now().toString().slice(-4);

    const newDrama: Drama = {
      id: slug,
      title: title.trim(),
      genre: genre.trim() || "Drama Pendek",
      synopsis: synopsis.trim(),
      posterColor,
      isTrending,
      published: true,
      episodes: [
        {
          id: `ep-1-${Date.now()}`,
          number: 1,
          title: "Episode Perdana",
          durationSec: 15,
          videoUrl:
            "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
          subtitles: [
            {
              start: 0,
              end: 15,
              text: `Selamat menonton ${title.trim()} di KlipraReels!`,
            },
          ],
        },
      ],
    };

    onAddDrama(newDrama);
    setSelectedDramaId(newDrama.id);
    setTitle("");
    setSynopsis("");
    setIsTrending(false);
    showNotice("Judul drama baru berhasil ditambahkan!");
  };

  const handleCreateEpisode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDramaId || !epTitle.trim() || !epVideoUrl.trim()) return;

    onAddEpisode(
      selectedDramaId,
      epTitle.trim(),
      epVideoUrl.trim(),
      epSubtitle.trim() || "Dialog episode baru (Bahasa Indonesia)."
    );
    setEpTitle("");
    setEpSubtitle("");
    showNotice("Episode baru berhasil ditambahkan ke drama!");
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between rounded-2xl border border-[#8C5CF6]/30 bg-gradient-to-r from-[#8C5CF6]/20 to-[#F04E83]/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8C5CF6] text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Dashboard Admin MVP</h2>
            <p className="text-xs text-white/70">
              Kelola katalog, episode, subtitle, & status tayang
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#F7F5FA]">
          {dramas.length} Judul
        </span>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-xs font-medium text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          {notice}
        </div>
      )}

      {/* Catatan Lisensi */}
      <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200/90">
        <strong>Pengingat Lisensi:</strong> Pastikan setiap video, poster, dan
        subtitle yang diunggah memiliki izin distribusi digital resmi di
        Indonesia.
      </div>

      {/* Form Tambah Judul Drama */}
      <form
        onSubmit={handleCreateDrama}
        className="space-y-3 rounded-2xl border border-white/10 bg-[#211E2E] p-4"
      >
        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
          <Plus className="h-4 w-4 text-[#F04E83]" />
          Tambah Judul Drama Baru
        </h3>

        <div>
          <label className="mb-1 block text-xs text-white/70">Judul Drama</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Menantu Rahasia Sang Presdir"
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#F04E83] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="mb-1 block text-xs text-white/70">Genre</label>
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white focus:border-[#F04E83] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/70">Tema Poster</label>
            <select
              value={posterColor}
              onChange={(e) => setPosterColor(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white focus:border-[#F04E83] focus:outline-none"
            >
              {POSTER_THEMES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/70">Sinopsis Singkat</label>
          <textarea
            rows={2}
            required
            value={synopsis}
            onChange={(e) => setSynopsis(e.target.value)}
            placeholder="Tulis ringkasan cerita drama..."
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#F04E83] focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2 text-xs text-white/80">
          <input
            type="checkbox"
            checked={isTrending}
            onChange={(e) => setIsTrending(e.target.checked)}
            className="accent-[#F04E83]"
          />
          Tampilkan di bagian Trending
        </label>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#F04E83] py-2.5 text-xs font-bold text-white shadow-lg shadow-[#F04E83]/25 active:scale-98"
        >
          Simpan Judul Drama
        </button>
      </form>

      {/* Form Tambah Episode */}
      <form
        onSubmit={handleCreateEpisode}
        className="space-y-3 rounded-2xl border border-white/10 bg-[#211E2E] p-4"
      >
        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
          <Film className="h-4 w-4 text-[#8C5CF6]" />
          Tambah Episode & Subtitle
        </h3>

        <div>
          <label className="mb-1 block text-xs text-white/70">Pilih Drama</label>
          <select
            value={selectedDramaId}
            onChange={(e) => setSelectedDramaId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white focus:border-[#8C5CF6] focus:outline-none"
          >
            {dramas.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title} ({d.episodes.length} Ep)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/70">Judul Episode</label>
          <input
            type="text"
            required
            value={epTitle}
            onChange={(e) => setEpTitle(e.target.value)}
            placeholder="Contoh: Rahasia di Balik Pintu"
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#8C5CF6] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/70">
            URL Video (MP4 / Stream)
          </label>
          <input
            type="url"
            required
            value={epVideoUrl}
            onChange={(e) => setEpVideoUrl(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-xs text-white/80 focus:border-[#8C5CF6] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/70">
            Subtitle Bahasa Indonesia (Preview 0–15 detik)
          </label>
          <input
            type="text"
            value={epSubtitle}
            onChange={(e) => setEpSubtitle(e.target.value)}
            placeholder="Contoh: Aku tidak akan menyerahkan perusahaan ini!"
            className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2 text-sm text-white placeholder:text-white/35 focus:border-[#8C5CF6] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#8C5CF6] py-2.5 text-xs font-bold text-white shadow-lg shadow-[#8C5CF6]/25 active:scale-98"
        >
          Tambah Episode
        </button>
      </form>

      {/* Daftar Katalog Terkelola */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-white">Daftar Katalog Drama</h3>
        {dramas.map((drama) => (
          <div
            key={drama.id}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#211E2E] p-3.5"
          >
            <div className="min-w-0 pr-3">
              <div className="flex items-center gap-2">
                <h4 className="truncate text-sm font-bold text-white">
                  {drama.title}
                </h4>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    drama.published
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-white/10 text-white/60"
                  }`}
                >
                  {drama.published ? "Tayang" : "Draft"}
                </span>
              </div>
              <p className="text-xs text-white/60">
                {drama.genre} • {drama.episodes.length} Episode
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onTogglePublish(drama.id)}
                title={drama.published ? "Sembunyikan" : "Tayangkan"}
                className="rounded-xl bg-white/10 p-2 text-white/80 hover:bg-white/15"
              >
                {drama.published ? (
                  <Eye className="h-4 w-4 text-emerald-400" />
                ) : (
                  <EyeOff className="h-4 w-4 text-white/50" />
                )}
              </button>
              <button
                onClick={() => onDeleteDrama(drama.id)}
                title="Hapus drama"
                className="rounded-xl bg-rose-500/15 p-2 text-rose-400 hover:bg-rose-500/25"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
