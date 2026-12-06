export interface WatchMilestoneConfig {
  id: string;
  minutes: number;
  label: string;
  baseCoins: number;
  adBonusCoins: number;
}

export const REWARDS_CONFIG = {
  coinToIdrRate: 10, // 10 Koin = Rp 1
  autoConvertHourWib: 0, // Otomatis konversi pukul 00:00
  minWithdrawIdr: 15000,
  requiredActiveDays: 7,
  watchMilestones: [
    { id: "m1", minutes: 5, label: "5 mnt", baseCoins: 50, adBonusCoins: 50 },
    { id: "m2", minutes: 15, label: "15 mnt", baseCoins: 80, adBonusCoins: 80 },
    { id: "m3", minutes: 30, label: "30 mnt", baseCoins: 120, adBonusCoins: 120 },
    { id: "m4", minutes: 45, label: "45 mnt", baseCoins: 180, adBonusCoins: 180 },
    { id: "m5", minutes: 60, label: "60 mnt", baseCoins: 250, adBonusCoins: 250 },
  ] as WatchMilestoneConfig[],
  referral: {
    totalRewardCoins: 2000,
    stages: [
      { step: 1, label: "Daftar & Verifikasi Perangkat", sharePercent: 20, minWatchMinutes: 0 },
      { step: 2, label: "Nonton Drama 15 Menit", sharePercent: 30, minWatchMinutes: 15 },
      { step: 3, label: "Aktif Check-in 3 Hari", sharePercent: 50, minWatchMinutes: 30 },
    ],
    maxReferralsPerIpPerDay: 2,
    allowedCountryCodes: ["ID"],
  },
} as const;
