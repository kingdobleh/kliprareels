import { NextRequest, NextResponse } from "next/server";
import { REWARDS_CONFIG } from "@/lib/rewardsConfig";

const SUSPECTED_HOSTING_KEYWORDS = [
  "amazon", "aws", "google", "cloud", "digitalocean", "linode", "vultr",
  "ovh", "hetzner", "choopa", "m247", "datacamp", "cdn77", "leaseweb",
  "contabo", "scaleway", "oracle", "azure", "alibaba", "tencent", "vpn",
  "proxy", "hosting", "server", "akamai", "cloudflare", "fastly"
];

export async function GET(req: NextRequest) {
  const forwardedFor = req.headers.get("x-forwarded-for") || "";
  const clientIp = forwardedFor.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const ipCountryCode = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  const ipTimezone = req.headers.get("x-vercel-ip-timezone") || "";
  const asnOrg = (req.headers.get("x-vercel-ip-as-organization") || "").toLowerCase();

  const isLocalDev = clientIp === "unknown" || clientIp === "::1" || clientIp.startsWith("127.");
  const isDatacenter = SUSPECTED_HOSTING_KEYWORDS.some((kw) => asnOrg.includes(kw));
  const isForeignCountry =
    !isLocalDev &&
    ipCountryCode !== "" &&
    !REWARDS_CONFIG.referral.allowedCountryCodes.includes(ipCountryCode as "ID");

  const isVpn = isDatacenter || isForeignCountry;
  const now = new Date();
  const serverDateWib = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

  return NextResponse.json({
    ip: clientIp,
    ipCountryCode: ipCountryCode || (isLocalDev ? "ID" : "UNKNOWN"),
    ipTimezone,
    isVpn,
    isProxy: isDatacenter,
    isDatacenter,
    serverNowMs: now.getTime(),
    serverDateWib,
    checkedAt: now.toISOString(),
  });
}
