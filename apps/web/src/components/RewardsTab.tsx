"use client";

import { useRewards } from "@/hooks/useRewards";
import { fetchServerNetworkIntel, getDiffCalendarDays, isDeviceClockTampered, NetworkIntelInput } from "@/lib/deviceGuard";
import { REWARDS_CONFIG, WithdrawTierConfig } from "@/lib/rewardsConfig";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Coins, History, Info, PlayCircle, Sparkles, Tv, Wallet, X, Lock, ShieldCheck, ShieldAlert, Copy, Users } from "lucide-react";

interface RewardsTabProps {
  points: number;
  checkedInToday: boolean;
  watchedCount: number;
  onClaimDaily: () => void;
  onAddPoints?: (amount: number) => void;
  onGoWatch: () => void;
}

interface RewardLog {
  id: string;
  label: string;
  amount: string;
  time: string;
}

const MILESTONES = [
  { id: 1, label: "5 mnt", base: 50, ad: 250 },
  { id: 2, label: "15 mnt", base: 80, ad: 400 },
  { id: 3, label: "30 mnt", base: 120, ad: 600 },
  { id: 4, label: "45 mnt", base: 180, ad: 900 },
  { id: 5, label: "60 mnt", base: 250, ad: 1250 },
];

const WITHDRAW_TIERS = [
  { rp: 15000, coins: 150000, slots: 8 },
  { rp: 30000, coins: 300000, slots: 5 },
  { rp: 80000, coins: 800000, slots: 2 },
];

export function RewardsTab({ points, checkedInToday, watchedCount, onClaimDaily, onAddPoints, onGoWatch }: RewardsTabProps) {

  const [saldoRupiah, setSaldoRupiah] = useState(0);


  useEffect(() => {
    const todayKey = new Date().toLocaleDateString("en-CA");
    const savedRp = Number(localStorage.getItem("klipra_rp_balance") || "0");
    const savedCoins = Number(localStorage.getItem("klipra_coins") || "0");
    const lastDate = localStorage.getItem("klipra_last_coin_date");

    if (lastDate && lastDate !== todayKey && savedCoins > 0) {
      const convertedRp = Math.floor(savedCoins / 10);
      const nextRp = savedRp + convertedRp;
      setSaldoRupiah(nextRp);
      
      localStorage.setItem("klipra_rp_balance", String(nextRp));
      localStorage.setItem("klipra_coins", "0");
    } else {
      setSaldoRupiah(savedRp);
    }
    localStorage.setItem("klipra_last_coin_date", todayKey);
  }, []);

  const [view, setView] = useState<"main" | "withdraw" | "history">("main");
  const [wallet, setWallet] = useState<"OVO" | "GoPay">("OVO");
  const [walletNumber, setWalletNumber] = useState("");
  const [selectedTier, setSelectedTier] = useState<number>(15000);
  const [streak, setStreak] = useState<number>(1);
  const [claimedIds, setClaimedIds] = useState<number[]>([]);
  const [logs, setLogs] = useState<RewardLog[]>([]);
  const [popup, setPopup] = useState<{ title: string; base: number; ad: number; milestoneId?: number; isDaily?: boolean } | null>(null);
  const [adPlaying, setAdPlaying] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  useEffect(() => {
    try {
      const s = Number(localStorage.getItem("klipra_streak") || "1");
      const lastDate = localStorage.getItem("klipra_last_checkin");
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      if (lastDate && lastDate !== today && lastDate !== yesterday) {
        setStreak(1);
        localStorage.setItem("klipra_streak", "1");
      } else {
        setStreak(Math.min(7, Math.max(1, s)));
      }
      const savedLogs = localStorage.getItem("klipra_reward_logs");
      if (savedLogs) setLogs(JSON.parse(savedLogs));
    } catch {}
  }, []);

  const rupiah = saldoRupiah;
  const nextMilestone = MILESTONES.find((m) => !claimedIds.includes(m.id));

  const [watchSeconds, setWatchSeconds] = useState(0);

  const { referrals, referralVaultIdr, registerReferral, claimReferralVaultToMainRp, securityReport, config: rewardCfg } = useRewards(false);
  const [serverNet, setServerNet] = useState<NetworkIntelInput>({});
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    fetchServerNetworkIntel().then(setServerNet);
  }, []);

  const inviteCode = (securityReport?.deviceId || "KLP-GUEST").replace("KLP-", "KLIPRA-");
  const isNetworkFlagged = Boolean(securityReport?.isSuspectedVpn || serverNet.isVpn || serverNet.isDatacenter);

  interface WithdrawHistoryItem {
    rp: number;
    timestampMs: number;
  }
  const [withdrawRecords, setWithdrawRecords] = useState<WithdrawHistoryItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("klipra_withdraw_records_v1");
      if (raw) setWithdrawRecords(JSON.parse(raw));
    } catch {
      setWithdrawRecords([]);
    }
  }, []);

  const isClockManipulated = isDeviceClockTampered(serverNet.serverNowMs);
  const trustedTodayWib =
    !isClockManipulated && serverNet.serverDateWib
      ? serverNet.serverDateWib
      : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

  // Otomatis reset streak jika pengguna lupa login/check-in 1 hari penuh (> 1 hari kalender WIB)
  useEffect(() => {
    if (isClockManipulated) return;
    const lastCheckinDate = localStorage.getItem("klipra_last_checkin_wib");
    if (lastCheckinDate) {
      const gapDays = getDiffCalendarDays(lastCheckinDate, trustedTodayWib);
      if (gapDays > 1 && typeof setStreak === "function") {
        setStreak(0);
        localStorage.removeItem("klipra_last_checkin_wib");
      }
    }
  }, [isClockManipulated, trustedTodayWib]);

  const getTierAvailability = (tier: WithdrawTierConfig) => {
    const nowMs = serverNet.serverNowMs || Date.now();
    const windowMs = tier.periodDays * 86400000;
    const usedInPeriod = withdrawRecords.filter(
      (item) => item.rp === tier.rp && nowMs - item.timestampMs < windowMs
    ).length;

    const missingPrevTier =
      tier.requiresPreviousTierRp &&
      !withdrawRecords.some((item) => item.rp === tier.requiresPreviousTierRp);

    if (missingPrevTier) {
      return {
        allowed: false,
        usedInPeriod,
        lockReason: `Wajib tarik Rp ${tier.requiresPreviousTierRp?.toLocaleString("id-ID")} dulu`,
      };
    }
    if (usedInPeriod >= tier.maxCount) {
      return {
        allowed: false,
        usedInPeriod,
        lockReason: `Limit tercapai (${tier.periodLabel})`,
      };
    }
    return { allowed: true, usedInPeriod, lockReason: "" };
  };



  useEffect(() => {
    const syncWatch = () => {
      const todayKey = new Date().toLocaleDateString("en-CA");
      const savedDate = localStorage.getItem("klipra_watch_date");
      if (savedDate !== todayKey) {
        localStorage.setItem("klipra_watch_date", todayKey);
        localStorage.setItem("klipra_watch_seconds", "0");
        setWatchSeconds(0);
      } else {
        setWatchSeconds(Number(localStorage.getItem("klipra_watch_seconds") || "0"));
      }
    };
    syncWatch();
    const iv = setInterval(syncWatch, 1000);
    return () => clearInterval(iv);
  }, []);

  const getReqSeconds = (item: { label?: string; minutes?: number }) => {
    if (typeof item.minutes === "number") return item.minutes * 60;
    const m = String(item.label || "").match(/(\d+)/);
    return m ? Number(m[1]) * 60 : 300;
  };
  const nextReqSeconds = nextMilestone ? getReqSeconds(nextMilestone) : 0;
  const canClaimNext = Boolean(nextMilestone && watchSeconds >= nextReqSeconds);
  const remainSeconds = nextMilestone ? Math.max(0, nextReqSeconds - watchSeconds) : 0;
  const remainText = `${String(Math.floor(remainSeconds / 60)).padStart(2, "0")}:${String(remainSeconds % 60).padStart(2, "0")}`;

  const dailyBase = streak === 7 ? 3000 : 200 + streak * 50;
  const dailyAd = dailyBase * 2;

  const pushLog = (label: string, amount: string) => {
    const entry: RewardLog = {
      id: String(Date.now()),
      label,
      amount,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    };
    const next = [entry, ...logs].slice(0, 20);
    setLogs(next);
    localStorage.setItem("klipra_reward_logs", JSON.stringify(next));
  };

  const finishClaim = (earned: number, sourceLabel: string) => {
    if (!popup) return;
    onAddPoints?.(earned);
    pushLog(sourceLabel, `+${earned.toLocaleString("id-ID")} Koin`);
    if (popup.milestoneId) setClaimedIds((prev) => [...prev, popup.milestoneId!]);
    if (popup.isDaily) {
      onClaimDaily();
      const nextStreak = streak >= 7 ? 7 : streak + 1;
      setStreak(nextStreak);
      localStorage.setItem("klipra_streak", String(nextStreak));
      localStorage.setItem("klipra_last_checkin", new Date().toDateString());
    }
    setPopup(null);
  };

  const triggerAdClaim = () => {
    if (!popup || adPlaying) return;
    setAdPlaying(true);
    setTimeout(() => {
      setAdPlaying(false);
      finishClaim(popup.ad, `${popup.title} (Bonus Iklan)`);
    }, 1800);
  };

  if (view === "history") {

  return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setView("main")} className="rounded-full bg-white/10 p-2 text-white">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h2 className="text-sm font-extrabold text-white">Riwayat Reward</h2>
        </div>
        {logs.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-[#211E2E] p-6 text-center text-xs text-white/55">Belum ada catatan koin masuk.</p>
        ) : (
          <div className="space-y-2">
            {logs.map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#211E2E] p-3">
                <div>
                  <p className="text-xs font-bold text-white">{item.label}</p>
                  <p className="text-[10px] text-white/50">{item.time}</p>
                </div>
                <span className="text-xs font-extrabold text-amber-300">{item.amount}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (view === "withdraw") {
    const tiersList = REWARDS_CONFIG.withdrawTiers;
    const activeTier = tiersList.find((t) => t.rp === selectedTier) || tiersList[0];
    const activeStatus = getTierAvailability(activeTier);
    const totalAvailableIdr = rupiah + saldoRupiah;
    const canWithdraw =
      !isClockManipulated &&
      activeStatus.allowed &&
      totalAvailableIdr >= activeTier.rp &&
      streak >= 7 &&
      walletNumber.trim().length >= 9;

    return (
      <div className="space-y-4 pb-8">
        <div className="flex items-center justify-between">
          <button onClick={() => setView("main")} className="rounded-full bg-white/10 p-2 text-white">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button onClick={() => setView("history")} className="flex items-center gap-1 text-xs font-bold text-amber-300">
            <History className="h-3.5 w-3.5" /> Riwayat reward
          </button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#211E2E] p-4">
          <button type="button" onClick={() => setShowTerms(true)} className="flex items-center gap-1.5 py-1 text-xs text-white/70 active:opacity-70">Saldo Rupiah <Info className="h-4 w-4 text-amber-300" /></button>
          <p className="mt-1 text-2xl font-extrabold text-white">
            Rp {rupiah.toLocaleString("id-ID")} <span className="text-xs font-semibold text-amber-300">= {points.toLocaleString("id-ID")} Koin</span>
          </p>
        </div>

        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-[#211E2E] p-4">
          <h3 className="text-xs font-extrabold uppercase text-white/75">Pilih Tingkatan Penarikan</h3>
          {tiersList.map((tier) => {
              const status = getTierAvailability(tier);
              const isSelected = selectedTier === tier.rp;
              return (
                <div
                  key={tier.rp}
                  onClick={() => setSelectedTier(tier.rp)}
                  className={`cursor-pointer rounded-xl border p-3.5 transition-all duration-200 ${
                    !status.allowed
                      ? "border-white/10 bg-[#171521]/60 opacity-75"
                      : isSelected
                      ? "border-amber-400 bg-amber-400/15"
                      : "border-white/10 bg-[#171521]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-base font-extrabold text-white">
                        Rp {tier.rp.toLocaleString("id-ID")}
                      </span>
                      <span className="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {tier.periodLabel} ({status.usedInPeriod}/{tier.maxCount})
                      </span>
                    </div>
                    {!status.allowed && (
                      <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        {status.lockReason}
                      </span>
                    )}
                  </div>
                  {tier.requiresPreviousTierRp && (
                    <p className="mt-1 text-[10px] text-white/55">
                      Syarat berjenjang: Selesaikan penarikan Rp {tier.requiresPreviousTierRp.toLocaleString("id-ID")} terlebih dahulu
                    </p>
                  )}
                </div>
              );
            })}

          <div className="pt-2">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-white/65">Metode Penarikan:</span>
              <button onClick={() => setWallet(wallet === "OVO" ? "GoPay" : "OVO")} className="rounded-full bg-white/10 px-3 py-1 font-bold text-amber-300">
                {wallet} &gt;
              </button>
            </div>
            <input
              type="tel"
              value={walletNumber}
              onChange={(e) => setWalletNumber(e.target.value)}
              placeholder={`Nomor HP ${wallet} (contoh: 0812...)`}
              className="w-full rounded-xl border border-white/10 bg-[#171521] px-3 py-2.5 text-xs text-white"
            />
          </div>

          <button
            disabled={!canWithdraw}
            onClick={() => {
              if (saldoRupiah >= activeTier.rp) {
                    const nextSaldoRp = saldoRupiah - activeTier.rp;
                    setSaldoRupiah(nextSaldoRp);
                    localStorage.setItem("klipra_rp_balance", String(nextSaldoRp));
                  } else {
                    onAddPoints?.(-activeTier.coins);
                  }
                  const nextRecs = [{ rp: activeTier.rp, timestampMs: serverNet.serverNowMs || Date.now() }, ...withdrawRecords];
                  setWithdrawRecords(nextRecs);
                  localStorage.setItem("klipra_withdraw_records_v1", JSON.stringify(nextRecs));
                  pushLog(`Penarikan ${wallet}`, `-Rp ${activeTier.rp.toLocaleString("id-ID")} (Diproses)`);
              alert(`Pengajuan penarikan Rp ${activeTier.rp.toLocaleString("id-ID")} ke ${wallet} (${walletNumber}) berhasil! Estimasi verifikasi 3–5 hari kerja.`);
              setView("main");
            }}
            className="btn-anim mt-2 w-full rounded-full bg-amber-400 py-3 text-xs font-extrabold text-[#171521] disabled:bg-white/10 disabled:text-white/40"
          >
            Ambil reward saya
          </button>
        </div>

        <p className="text-center text-[11px] text-white/55">
          Harap baca <button onClick={() => setShowTerms(true)} className="font-bold text-amber-300 underline">Syarat &amp; Ketentuan</button> sebelum mengajukan penarikan.
        </p>
        {showTerms && (
        <div className="fixed inset-0 z-[999] flex items-end justify-center bg-black/80 sm:items-center">
          <div className="w-full max-w-md rounded-t-3xl border border-white/15 bg-[#1E1B2B] p-5 sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">Syarat &amp; Ketentuan Reward</h3>
              <button onClick={() => setShowTerms(false)} className="rounded-full bg-white/10 p-1.5 text-white/75">
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-white/75">
              <li>Kurs tetap: <strong>10 Koin = Rp 1</strong>. Koin hari ini otomatis dikonversi menjadi Saldo Rupiah setiap pukul <strong>00:00</strong>.</li>
              <li>Penarikan mengikuti tingkatan nominal (Rp 15.000, Rp 30.000, Rp 80.000) dengan syarat wajib masuk <strong>7 hari berturut-turut</strong>.</li>
              <li>Dana dikirim ke akun <strong>OVO</strong> atau <strong>GoPay</strong> yang ditautkan setelah verifikasi dalam <strong>3 hingga 5 hari kerja</strong>.</li>
            </ol>
          </div>
        </div>
      )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-[#2B2238] via-[#211E2E] to-[#171521] p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <button onClick={() => setView("withdraw")} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white">
            <Wallet className="h-3.5 w-3.5 text-amber-300" /> Tarik &gt; <span className="text-amber-300">{wallet}</span>
          </button>
          <button onClick={() => setView("history")} className="flex items-center gap-1 text-xs font-bold text-amber-300">
            <Coins className="h-3.5 w-3.5" /> Riwayat &gt;
          </button>
        </div>

        <div className="mt-3 flex items-baseline justify-between">
          <div>
            <p className="text-2xl font-extrabold text-white">Rp {rupiah.toLocaleString("id-ID")}</p>
            <button onClick={() => setShowTerms(true)} className="mt-0.5 flex items-center gap-1 text-[11px] text-white/60">
              Otomatis cv jam 00:00 <Info className="h-3 w-3 text-amber-300" />
            </button>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-amber-300">{points.toLocaleString("id-ID")}</p>
            <p className="mt-0.5 text-[11px] text-white/55">Koin Hari Ini</p>
          </div>
        </div>

        <button onClick={() => setView("withdraw")} className="btn-anim mt-4 w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-xs font-extrabold text-[#171521]">
          Tarik Saldo (Min. Rp 15.000)
        </button>
      </div>

      <div className="space-y-3 rounded-2xl border border-white/10 bg-[#211E2E] p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-white">Bonus Nonton Harian</h2>
            <p className="text-[11px] text-amber-300">Selesai {claimedIds.length}/{MILESTONES.length} tahap</p>
          </div>
          <Sparkles className="h-5 w-5 text-amber-300" />
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {MILESTONES.map((item) => {
            const done = claimedIds.includes(item.id);
            const active = nextMilestone?.id === item.id;
            const reqSec = getReqSeconds(item);
            const ready = active && watchSeconds >= reqSec;
            return (
              <div
                key={item.id}
                onClick={() => ready && setPopup({ title: `Bonus Nonton ${item.label}`, base: item.base, ad: item.ad, milestoneId: item.id })}
                className={`flex flex-col items-center rounded-xl border p-2 text-center transition ${
                  done
                    ? "border-emerald-400/30 bg-emerald-400/10 opacity-75"
                    : ready
                    ? "cursor-pointer border-amber-400 bg-amber-400/20 shadow-md shadow-amber-500/10"
                    : active
                    ? "border-amber-400/50 bg-[#171521]"
                    : "cursor-not-allowed border-white/5 bg-[#171521]/50 opacity-40"
                }`}
              >
                <div className={`flex h-6 w-6 items-center justify-center rounded-full ${
                  done ? "bg-emerald-400/20 text-emerald-400" : active ? "bg-amber-400/20 text-amber-300" : "bg-white/5 text-white/40"
                }`}>
                  {done ? <Check className="h-3.5 w-3.5" /> : active ? <Coins className="h-3.5 w-3.5" /> : <Lock className="h-3 w-3" />}
                </div>
                <span className="mt-1 text-xs font-extrabold text-white">{item.base}</span>
                <span className="text-[9px] text-white/55">{item.label}</span>
              </div>
            );
          })}
        </div>

        <button
          disabled={!canClaimNext}
          onClick={() => canClaimNext && nextMilestone && setPopup({ title: `Bonus Nonton ${nextMilestone.label}`, base: nextMilestone.base, ad: nextMilestone.ad, milestoneId: nextMilestone.id })}
          className="btn-anim w-full rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold text-[#171521] transition disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
        >
          {!nextMilestone
            ? "Semua Bonus Nonton Diklaim"
            : canClaimNext
            ? `Klaim (${nextMilestone.base} Koin)`
            : `Tonton drama ${remainText} lagi untuk klaim`}
        </button>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#211E2E] p-3.5">
          <div>
            <p className="text-xs font-bold text-white">Check-in Harian ({streak}/7 Hari)</p>
            <p className="text-[11px] text-amber-300">+{dailyBase.toLocaleString("id-ID")} Koin {streak === 7 && "• Bonus Hari ke-7!"}</p>
          </div>
          <button
            disabled={checkedInToday}
            onClick={() => setPopup({ title: `Check-in Hari ke-${streak}`, base: dailyBase, ad: dailyAd, isDaily: true })}
            className="rounded-xl bg-[#F04E83] px-3.5 py-2 text-xs font-bold text-white disabled:bg-white/10 disabled:text-white/45"
          >
            {checkedInToday ? "Sudah Klaim" : "Klaim"}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#211E2E] p-3.5">
          <div>
            <p className="text-xs font-bold text-white">Tonton Drama Pendek</p>
            <p className="text-[11px] text-white/60">{watchedCount} judul sudah ditonton</p>
          </div>
          <button onClick={onGoWatch} className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white">
            Tonton
          </button>
        </div>
      </div>

      
        {/* Kartu Misi Undang Teman Anti-Tuyul & Anti-VPN */}
        <div className="space-y-3.5 rounded-2xl border border-white/10 bg-[#211E2E] p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#F04E83]" />
                <h2 className="text-sm font-extrabold text-white">Undang Teman</h2>
              </div>
              <p className="mt-0.5 text-[11px] text-white/60">
                Teman pertama <span className="font-bold text-amber-300">Rp 5.000</span> • Kumpulkan hingga{" "}
                <span className="font-bold text-emerald-300">Rp {rewardCfg.referral.vaultTargetIdr.toLocaleString("id-ID")}</span> untuk klaim
              </p>
            </div>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                isNetworkFlagged
                  ? "border-rose-400/30 bg-rose-500/15 text-rose-300"
                  : "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
              }`}
            >
              {isNetworkFlagged ? <ShieldAlert className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}
              {isNetworkFlagged ? "VPN/Proxy" : "Aman"}
            </span>
          </div>

          {/* Brankas Progresif Menuju Rp 50.000 */}
          {(() => {
            const target = rewardCfg.referral.vaultTargetIdr;
            const cappedVault = Math.min(target, referralVaultIdr);
            const pct = Math.min(100, Math.round((cappedVault / target) * 100));
            const canOpenClaim = cappedVault >= target;
            const validCount = referrals.filter((x) => x.status === "valid").length;
            const invalidCount = referrals.filter((x) => x.status === "invalid").length;
            const remainRp = Math.max(0, target - cappedVault);

            return (
              <div className="space-y-2.5 rounded-xl border border-amber-400/20 bg-[#171521] p-3">
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">Brankas Referral</p>
                    <p className="text-lg font-extrabold text-amber-300">
                      Rp {cappedVault.toLocaleString("id-ID")}{" "}
                      <span className="text-xs font-semibold text-white/40">/ Rp {target.toLocaleString("id-ID")}</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-bold text-white/70">
                    {validCount} Valid • {invalidCount} Gugur
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F04E83] via-amber-400 to-emerald-400 transition-all duration-500 ease-out"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <button
                  type="button"
                  disabled={!canOpenClaim}
                  onClick={() => {
                    const claimed = claimReferralVaultToMainRp();
                    if (claimed > 0) {
                      setSaldoRupiah((prev) => prev + claimed);
                    }
                  }}
                  className="btn-anim w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 py-2.5 text-xs font-extrabold text-[#171521] shadow-lg shadow-emerald-500/20 transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:from-white/10 disabled:to-white/10 disabled:text-white/40 disabled:shadow-none"
                >
                  {canOpenClaim
                    ? `Klaim Rp ${target.toLocaleString("id-ID")} ke Saldo Rp!`
                    : `Kurang Rp ${remainRp.toLocaleString("id-ID")} lagi untuk buka klaim`}
                </button>
              </div>
            );
          })()}

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#171521] px-3 py-2.5">
            <div>
              <p className="text-[10px] text-white/45">Kode Undangan Kamu</p>
              <p className="font-mono text-xs font-extrabold tracking-wider text-amber-300">{inviteCode}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`Nonton drama pendek dibayar di KlipraReels! Pakai kodeku: ${inviteCode}`);
                setCopiedCode(true);
                setTimeout(() => setCopiedCode(false), 2000);
              }}
              className="btn-anim flex items-center gap-1.5 rounded-xl bg-[#F04E83] px-3 py-1.5 text-xs font-bold text-white transition-all duration-200 active:scale-95"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedCode ? "Tersalin!" : "Salin"}
            </button>
          </div>

          {/* Uji Coba Filter Anti-Tuyul / Anti-VPN */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const randomId = `KLP-FRIEND-${Math.floor(1000 + Math.random() * 9000)}`;
                registerReferral(`Teman #${referrals.length + 1}`, randomId, {
                  ipCountryCode: "ID",
                  isVpn: false,
                  isDatacenter: false,
                });
              }}
              className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 py-2 text-[11px] font-bold text-emerald-300 transition-all hover:bg-emerald-500/20 active:scale-95"
            >
              + Simulasi Teman Valid
            </button>
            <button
              type="button"
              onClick={() => {
                const myId = securityReport?.deviceId || "KLP-SAME";
                registerReferral(`Akun Tuyul/VPN #${referrals.length + 1}`, myId, {
                  ipCountryCode: "SG",
                  isVpn: true,
                  isDatacenter: true,
                });
              }}
              className="rounded-xl border border-rose-400/25 bg-rose-500/10 py-2 text-[11px] font-bold text-rose-300 transition-all hover:bg-rose-500/20 active:scale-95"
            >
              + Uji Tuyul / VPN
            </button>
          </div>

          {/* Daftar Riwayat Referral Valid vs Invalid */}
          {referrals.length > 0 && (
            <div className="space-y-1.5 border-t border-white/10 pt-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/45">
                Riwayat Undangan ({referrals.length})
              </p>
              <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                {referrals.map((ref) => (
                  <div
                    key={ref.id}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-[#171521]/90 px-3 py-2"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-bold text-white">{ref.inviteeName}</p>
                      <p className="truncate text-[10px] text-white/50">
                        {ref.status === "valid"
                          ? `+Rp ${ref.earnedIdr.toLocaleString("id-ID")} masuk Brankas Referral`
                          : `Gugur (Rp 0) • ${ref.invalidReason || "Terdeteksi pelanggaran perangkat/VPN"}`}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                        ref.status === "valid"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      {ref.status === "valid" ? "Valid" : "Gugur"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      {popup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-5">
          <div className="relative w-full max-w-xs rounded-3xl border border-amber-400/40 bg-gradient-to-b from-[#2B2238] to-[#171521] p-6 text-center shadow-2xl">
            <button onClick={() => !adPlaying && setPopup(null)} className="absolute top-3.5 right-3.5 rounded-full bg-white/10 p-1.5 text-white/70">
              <X className="h-4 w-4" />
            </button>
            <p className="text-sm font-extrabold text-white">Gandakan Hadiahmu</p>
            <div className="mx-auto my-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
              <Coins className="h-8 w-8" />
            </div>
            <p className="text-3xl font-extrabold text-amber-300">{popup.ad.toLocaleString("id-ID")} Koin</p>
            <p className="mt-1 text-[11px] text-white/60">Setara Rp {saldoRupiah.toLocaleString("id-ID")}</p>

            <button
              disabled={adPlaying}
              onClick={triggerAdClaim}
              className="btn-anim mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-3 text-xs font-extrabold text-[#171521]"
            >
              {adPlaying ? <><Tv className="h-4 w-4 animate-pulse" /> Memutar Iklan...</> : <><PlayCircle className="h-4 w-4" /> Klaim semua [AD]</>}
            </button>

            <button
              disabled={adPlaying}
              onClick={() => finishClaim(popup.base, popup.title)}
              className="mt-3.5 block w-full text-xs font-semibold text-white/80 underline"
            >
              Klaim langsung {popup.base.toLocaleString("id-ID")} koin (tanpa iklan)
            </button>
          </div>
        </div>
      )}

      {showTerms && (
        <div className="fixed inset-0 z-[999] flex items-end justify-center bg-black/80 sm:items-center">
          <div className="w-full max-w-md rounded-t-3xl border border-white/15 bg-[#1E1B2B] p-5 sm:rounded-3xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white">Syarat &amp; Ketentuan Reward</h3>
              <button onClick={() => setShowTerms(false)} className="rounded-full bg-white/10 p-1.5 text-white/75">
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-white/75">
              <li>Kurs tetap: <strong>10 Koin = Rp 1</strong>. Koin hari ini otomatis dikonversi menjadi Saldo Rupiah setiap pukul <strong>00:00</strong>.</li>
              <li>Penarikan mengikuti tingkatan nominal (Rp 15.000, Rp 30.000, Rp 80.000) dengan syarat wajib masuk <strong>7 hari berturut-turut</strong>.</li>
              <li>Dana dikirim ke akun <strong>OVO</strong> atau <strong>GoPay</strong> yang ditautkan setelah verifikasi dalam <strong>3 hingga 5 hari kerja</strong>.</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
