export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Emblem Monogram K + Bingkai Vertikal 9:16 */}
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-[#231D33] to-[#161320] shadow-md">
        <svg
          viewBox="0 0 32 32"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="klipraGrad" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F04E83" />
              <stop offset="100%" stopColor="#8C5CF6" />
            </linearGradient>
          </defs>
          {/* Bingkai Layar Vertikal */}
          <rect
            x="6.5"
            y="3.5"
            width="19"
            height="25"
            rx="4.5"
            stroke="url(#klipraGrad)"
            strokeWidth="2.2"
          />
          {/* Batang Kiri Monogram K */}
          <path
            d="M12 9.5V22.5"
            stroke="#F7F5FA"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Lengan Kanan K Membentuk Sudut Play */}
          <path
            d="M20.5 10L14.5 16L20.5 22"
            stroke="url(#klipraGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-[#F7F5FA]">
            Klipra<span className="text-[#F04E83]">Reels</span>
          </span>
          <span className="mt-0.5 text-[9px] font-semibold tracking-[0.2em] uppercase text-[#F7F5FA]/55">
            Short Drama
          </span>
        </div>
      )}
    </div>
  );
}
