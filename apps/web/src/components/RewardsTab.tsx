"use client";

interface RewardsTabProps {
  points: number;
  checkedInToday: boolean;
  watchedCount: number;
  onClaimDaily: () => void;
  onGoWatch: () => void;
}

export function RewardsTab({
  points,
  checkedInToday,
  watchedCount,
  onClaimDaily,
  onGoWatch,
}: RewardsTabProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-amber-400/25 bg-gradient-to-br from-[#2B2238] via-[#211E2E] to-[#171521] p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white/70">Saldo Poin KlipraReels</span>
          <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
            100 Poin = Rp1.000
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-amber-300">
            {points.toLocaleString("id-ID")}
          </span>
          <span className="text-xs font-semibold text-white/60">
            Poin (≈ Rp{(points * 10).toLocaleString("id-ID")})
          </span>
        </div>
        <button
          onClick={() =>
            alert("Penukaran poin ke DANA/GoPay/OVO aktif setelah mencapai 5.000 Poin (Rp50.000).")
          }
          className="btn-anim mt-4 w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-xs font-extrabold text-[#171521]"
        >
          Tukar Poin Jadi Saldo Tunai
        </button>
      </div>

      <div className="space-y-2.5">
        <h2 className="text-sm font-extrabold text-white">Misi Harian Kumpulkan Poin</h2>
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#211E2E] p-3.5">
          <div>
            <p className="text-xs font-bold text-white">Check-in Masuk Harian</p>
            <p className="text-[11px] text-amber-300">+100 Poin</p>
          </div>
          <button
            disabled={checkedInToday}
            onClick={onClaimDaily}
            className="rounded-xl bg-[#F04E83] px-3.5 py-2 text-xs font-bold text-white disabled:bg-white/10 disabled:text-white/45"
          >
            {checkedInToday ? "Sudah Klaim" : "Klaim"}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#211E2E] p-3.5">
          <div>
            <p className="text-xs font-bold text-white">Tonton 3 Episode Drama</p>
            <p className="text-[11px] text-amber-300">
              +150 Poin ({Math.min(watchedCount, 3)}/3 selesai)
            </p>
          </div>
          <button
            onClick={onGoWatch}
            className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white"
          >
            Tonton
          </button>
        </div>
      </div>
    </div>
  );
}
