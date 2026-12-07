export interface WatchMilestoneConfig {
  id: string;
  minutes: number;
  label: string;
  baseCoins: number;
  adBonusCoins: number;
}

export interface WithdrawTierConfig {
  rp: number;
  coins: number;
  maxCount: number;
  periodDays: number;
  periodLabel: string;
  requiresPreviousTierRp?: number;
}

export const REWARDS_CONFIG = {
  coinToIdrRate: 10, // 10 Koin = Rp 1
  autoConvertHourWib: 0, // Otomatis konversi pukul 00:00
  minWithdrawIdr: 15000,
  requiredActiveDays: 7,
  maxClockDriftMs: 5 * 60 * 1000, // Toleransi selisih jam HP vs server maksimal 5 menit
  withdrawTiers: [
    { rp: 15000, coins: 150000, maxCount: 2, periodDays: 7, periodLabel: "2x / minggu" },
    { rp: 30000, coins: 300000, maxCount: 2, periodDays: 30, periodLabel: "2x / bulan" },
    {
      rp: 80000,
      coins: 800000,
      maxCount: 1,
      periodDays: 30,
      periodLabel: "1x / bulan",
      requiresPreviousTierRp: 30000, // Wajib tarik Rp 30rb dulu sebelum boleh ke Rp 80rb
    },
  ] as WithdrawTierConfig[],
  watchMilestones: [
    { id: "m1", minutes: 5, label: "5 mnt", baseCoins: 50, adBonusCoins: 50 },
    { id: "m2", minutes: 15, label: "15 mnt", baseCoins: 80, adBonusCoins: 80 },
    { id: "m3", minutes: 30, label: "30 mnt", baseCoins: 120, adBonusCoins: 120 },
    { id: "m4", minutes: 45, label: "45 mnt", baseCoins: 180, adBonusCoins: 180 },
    { id: "m5", minutes: 60, label: "60 mnt", baseCoins: 250, adBonusCoins: 250 },
  ] as WatchMilestoneConfig[],
  referral: {
    vaultTargetIdr: 50000, // Wajib penuh Rp 50.000 & mentok di plafon ini
    progressiveTierIdr: [
      5000,
      4000, 4000,
      3000, 3000, 3000,
      2000, 2000, 2000, 2000,
      1500, 1500, 1500, 1500, 1500,
      1300, 1300, 1300, 1300, 1300,
      1200, 1200, 1200, 1200, 1200,
    ],
    fallbackTierIdr: 1000,
    verificationRequirements: {
      requireOtpPhoneId: true,
      blockVirtualNumbers: true,
      minWatchMinutes: 15,
      minCompletedAds: 3,
    },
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
