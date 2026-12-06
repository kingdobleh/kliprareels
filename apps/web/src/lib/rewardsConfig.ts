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
    vaultTargetIdr: 50000, // Wajib penuh Rp 50.000 sebelum bisa diklaim ke Saldo Rp
    // Kurva progresif: 12 teman valid = genap Rp 50.000 (teman ke-1 besar Rp 5.000, makin ke belakang makin menantang)
    progressiveTierIdr: [
      5000, 4800, 4600, 4400, 4200, 4000,
      4000, 3800, 3800, 3800, 3800, 3800,
    ],
    fallbackTierIdr: 3500,
    maxReferralsPerIpPerDay: 2,
    allowedCountryCodes: ["ID"],
  },
} as const;

export function getReferralRewardIdr(validIndexZeroBased: number): number {
  const tiers = REWARDS_CONFIG.referral.progressiveTierIdr;
  if (validIndexZeroBased < tiers.length) {
    return tiers[validIndexZeroBased];
  }
  return REWARDS_CONFIG.referral.fallbackTierIdr;
}
