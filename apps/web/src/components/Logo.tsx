export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F04E83] to-[#8C5CF6] shadow-lg shadow-[#F04E83]/25">
        <svg
          viewBox="0 0 32 32"
          className="h-5 w-5 text-white"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8 6V26"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M13 16L24 8.5V23.5L13 16Z"
            fill="currentColor"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-[#F7F5FA]">
            Klipra<span className="text-[#F04E83]">Reels</span>
          </span>
          <span className="text-[10px] font-medium tracking-widest uppercase text-[#F7F5FA]/60">
            DramaReels
          </span>
        </div>
      )}
    </div>
  );
}
