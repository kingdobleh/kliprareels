"use client";

export default function KlipraLogo({
  size = 40,
  className = "",
  draw = false,
}: {
  size?: number;
  className?: string;
  draw?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="klipraGold" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="0.5" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Wadah squircle dark elegan */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill="#191624"
        stroke="url(#klipraGold)"
        strokeWidth="2.5"
      />
      {/* Batang kiri huruf K (potongan pita film) */}
      <path
        d="M19 16V48"
        stroke="url(#klipraGold)"
        strokeWidth="6.5"
        strokeLinecap="round"
        style={
          draw
            ? {
                strokeDasharray: 40,
                strokeDashoffset: 40,
                animation: "klipraDraw 0.6s ease forwards",
              }
            : undefined
        }
      />
      {/* Sayap kanan K yang membentuk segitiga tombol Play */}
      <path
        d="M27 32L44 17C46.2 15.2 49 16.8 49 19.6V44.4C49 47.2 46.2 48.8 44 47L27 32Z"
        fill="url(#klipraGold)"
        style={
          draw
            ? {
                opacity: 0,
                transformOrigin: "38px 32px",
                animation: "klipraPop 0.45s cubic-bezier(0.22, 1, 0.36, 1) 0.35s forwards",
              }
            : undefined
        }
      />
    </svg>
  );
}
