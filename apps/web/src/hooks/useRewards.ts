"use client";

import { useCallback, useEffect, useState } from "react";
import { getReferralRewardIdr, REWARDS_CONFIG } from "@/lib/rewardsConfig";
import {
  DeviceSecurityReport,
  inspectDeviceAndVpn,
  NetworkIntelInput,
  ReferralValidationStatus,
  validateReferralAttempt,
} from "@/lib/deviceGuard";

export interface ReferralRecord {
  id: string;
  inviteeName: string;
  inviteeDeviceId: string;
  status: ReferralValidationStatus;
  invalidReason?: string;
  earnedIdr: number;
  createdAt: string;
}

export function useRewards(isWatchingDrama: boolean) {
  const [saldoRupiah, setSaldoRupiah] = useState<number>(0);
  const [watchSeconds, setWatchSeconds] = useState<number>(0);
  const [securityReport, setSecurityReport] = useState<DeviceSecurityReport | null>(null);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [referralVaultIdr, setReferralVaultIdr] = useState<number>(0);

  useEffect(() => {
    const report = inspectDeviceAndVpn();
    setSecurityReport(report);
    localStorage.setItem("klipra_device_id", report.deviceId);

    const todayKey = new Date().toLocaleDateString("en-CA");
    const savedRp = Number(localStorage.getItem("klipra_rp_balance") || "0");
    const savedCoins = Number(localStorage.getItem("klipra_coins") || "0");
    const lastDate = localStorage.getItem("klipra_last_coin_date");

    if (lastDate && lastDate !== todayKey && savedCoins > 0) {
      const convertedRp = Math.floor(savedCoins / REWARDS_CONFIG.coinToIdrRate);
      const nextRp = savedRp + convertedRp;
      setSaldoRupiah(nextRp);
      localStorage.setItem("klipra_rp_balance", String(nextRp));
      localStorage.setItem("klipra_coins", "0");
    } else {
      setSaldoRupiah(savedRp);
    }
    localStorage.setItem("klipra_last_coin_date", todayKey);

    const savedWatchDate = localStorage.getItem("klipra_watch_date");
    if (savedWatchDate !== todayKey) {
      localStorage.setItem("klipra_watch_date", todayKey);
      localStorage.setItem("klipra_watch_seconds", "0");
      setWatchSeconds(0);
    } else {
      setWatchSeconds(Number(localStorage.getItem("klipra_watch_seconds") || "0"));
    }

    try {
      const rawRefs = localStorage.getItem("klipra_referrals_v2");
      if (rawRefs) setReferrals(JSON.parse(rawRefs));
    } catch {
      setReferrals([]);
    }

    setReferralVaultIdr(Number(localStorage.getItem("klipra_ref_vault_idr") || "0"));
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

  const registerReferral = useCallback(
    (inviteeName: string, inviteeDeviceId: string, network?: NetworkIntelInput): ReferralRecord => {
      const myDeviceId = securityReport?.deviceId || localStorage.getItem("klipra_device_id") || "";
      const claimedIds = referrals.map((r) => r.inviteeDeviceId);

      const check = validateReferralAttempt({
        inviterDeviceId: myDeviceId,
        inviteeDeviceId,
        claimedDeviceIds: claimedIds,
        network,
      });

      const validCountBefore = referrals.filter((r) => r.status === "valid").length;
      const target = REWARDS_CONFIG.referral.vaultTargetIdr;
      const remainingRoom = Math.max(0, target - referralVaultIdr);
      const rawReward = check.status === "valid" ? getReferralRewardIdr(validCountBefore) : 0;
      const earnedIdr = Math.min(remainingRoom, rawReward);

      const record: ReferralRecord = {
        id: `REF-${Date.now()}`,
        inviteeName,
        inviteeDeviceId,
        status: check.status,
        invalidReason: check.reason,
        earnedIdr,
        createdAt: new Date().toISOString(),
      };

      setReferrals((prev) => {
        const next = [record, ...prev];
        localStorage.setItem("klipra_referrals_v2", JSON.stringify(next));
        return next;
      });

      if (earnedIdr > 0) {
        setReferralVaultIdr((prev) => {
          const nextVault = Math.min(REWARDS_CONFIG.referral.vaultTargetIdr, prev + earnedIdr);
          localStorage.setItem("klipra_ref_vault_idr", String(nextVault));
          return nextVault;
        });
      }

      return record;
    },
    [referrals, securityReport]
  );

  const claimReferralVaultToMainRp = useCallback((): number => {
    const target = REWARDS_CONFIG.referral.vaultTargetIdr;
    if (referralVaultIdr < target) return 0;

    const claimedAmount = target;
    const currentMainRp = Number(localStorage.getItem("klipra_rp_balance") || "0");
    const updatedMainRp = currentMainRp + claimedAmount;

    localStorage.setItem("klipra_rp_balance", String(updatedMainRp));
    localStorage.setItem("klipra_ref_vault_idr", "0");
    setSaldoRupiah(updatedMainRp);
    setReferralVaultIdr(0);

    return claimedAmount;
  }, [referralVaultIdr]);

  return {
    config: REWARDS_CONFIG,
    saldoRupiah,
    watchSeconds,
    securityReport,
    referrals,
    referralVaultIdr,
    registerReferral,
    claimReferralVaultToMainRp,
  };
}
