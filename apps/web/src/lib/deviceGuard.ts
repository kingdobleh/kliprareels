import { REWARDS_CONFIG } from "./rewardsConfig";

export type ReferralValidationStatus = "valid" | "invalid";

export interface DeviceSecurityReport {
  deviceId: string;
  isSuspectedVpn: boolean;
  isEmulatorOrBot: boolean;
  timezone: string;
  reasons: string[];
}

export interface NetworkIntelInput {
  ipCountryCode?: string;
  isVpn?: boolean;
  isProxy?: boolean;
  isDatacenter?: boolean;
  serverNowMs?: number;
  serverDateWib?: string;
}

function hashString(input: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).toUpperCase();
}

export function generateDeviceFingerprint(): string {
  if (typeof window === "undefined") return "SSR-DEVICE";

  const nav = window.navigator;
  const scr = window.screen;
  let canvasSig = "";

  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.textBaseline = "top";
      ctx.font = "14px Arial";
      ctx.fillStyle = "#f60";
      ctx.fillRect(12, 1, 62, 20);
      ctx.fillStyle = "#069";
      ctx.fillText("KlipraGuard_v1", 2, 15);
      canvasSig = canvas.toDataURL().slice(-64);
    }
  } catch {
    canvasSig = "no-canvas";
  }

  const rawSignals = [
    nav.userAgent,
    nav.language,
    String(nav.hardwareConcurrency || 0),
    String((nav as Navigator & { deviceMemory?: number }).deviceMemory || 0),
    `${scr.width}x${scr.height}x${scr.colorDepth}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown",
    canvasSig,
  ].join("|");

  return `KLP-${hashString(rawSignals)}`;
}

export function inspectDeviceAndVpn(network?: NetworkIntelInput): DeviceSecurityReport {
  if (typeof window === "undefined") {
    return { deviceId: "SSR-DEVICE", isSuspectedVpn: false, isEmulatorOrBot: false, timezone: "Asia/Jakarta", reasons: [] };
  }

  const reasons: string[] = [];
  const deviceId = generateDeviceFingerprint();
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const isIndoTz = /^(Asia\/(Jakarta|Pontianak|Makassar|Jayapura)|Etc\/GMT-[789])$/i.test(timezone);

  const isWebdriver = Boolean(window.navigator.webdriver);
  if (isWebdriver) {
    reasons.push("Lingkungan otomatisasi/emulator terdeteksi");
  }

  let isSuspectedVpn = false;
  if (network?.isVpn || network?.isProxy || network?.isDatacenter) {
    isSuspectedVpn = true;
    reasons.push("Koneksi VPN / Proxy / Datacenter terdeteksi");
  }

  if (network?.ipCountryCode) {
    const upperCountry = network.ipCountryCode.toUpperCase();
    if (!REWARDS_CONFIG.referral.allowedCountryCodes.includes(upperCountry as "ID")) {
      isSuspectedVpn = true;
      reasons.push(`IP luar wilayah (${upperCountry}) tidak diizinkan`);
    } else if (!isIndoTz) {
      isSuspectedVpn = true;
      reasons.push("Zona waktu perangkat tidak cocok dengan jaringan lokal");
    }
  } else if (!isIndoTz) {
    isSuspectedVpn = true;
    reasons.push("Zona waktu perangkat mencurigakan (indikasi VPN)");
  }

  return {
    deviceId,
    isSuspectedVpn,
    isEmulatorOrBot: isWebdriver,
    timezone,
    reasons,
  };
}

export function validateReferralAttempt(params: {
  inviterDeviceId: string;
  inviteeDeviceId: string;
  claimedDeviceIds: string[];
  network?: NetworkIntelInput;
}): { status: ReferralValidationStatus; reason?: string } {
  if (!params.inviteeDeviceId || params.inviterDeviceId === params.inviteeDeviceId) {
    return { status: "invalid", reason: "Perangkat yang sama tidak boleh saling mengundang" };
  }

  if (params.claimedDeviceIds.includes(params.inviteeDeviceId)) {
    return { status: "invalid", reason: "Perangkat ini sudah pernah terdaftar untuk bonus undangan" };
  }

  const security = inspectDeviceAndVpn(params.network);
  if (security.isSuspectedVpn || security.isEmulatorOrBot) {
    return {
      status: "invalid",
      reason: security.reasons[0] || "Aktivitas VPN/Proxy terdeteksi, bonus ditahan",
    };
  }

  return { status: "valid" };
}

export async function fetchServerNetworkIntel(): Promise<NetworkIntelInput> {
  try {
    const res = await fetch("/api/security/check", { cache: "no-store" });
    if (!res.ok) return {};
    const data = await res.json();
    return {
      ipCountryCode: data.ipCountryCode,
      isVpn: Boolean(data.isVpn),
      isProxy: Boolean(data.isProxy),
      isDatacenter: Boolean(data.isDatacenter),
      serverNowMs: typeof data.serverNowMs === "number" ? data.serverNowMs : undefined,
      serverDateWib: typeof data.serverDateWib === "string" ? data.serverDateWib : undefined,
    };
  } catch {
    return {};
  }
}

export function isDeviceClockTampered(serverNowMs?: number): boolean {
  if (!serverNowMs) return false;
  return Math.abs(Date.now() - serverNowMs) > REWARDS_CONFIG.maxClockDriftMs;
}

export function getDiffCalendarDays(fromDateYmd: string, toDateYmd: string): number {
  const [fy, fm, fd] = fromDateYmd.split("-").map(Number);
  const [ty, tm, td] = toDateYmd.split("-").map(Number);
  if (!fy || !ty) return 0;
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86400000);
}
