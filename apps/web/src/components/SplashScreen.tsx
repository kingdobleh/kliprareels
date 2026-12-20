"use client";

import { useEffect, useState } from "react";

export default function SplashScreen({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 1200);
    const hideTimer = setTimeout(() => setVisible(false), 1600);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <>
      {visible && (
        <div
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#14121D] transition-opacity duration-400 ${
            fading ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="flex flex-col items-center gap-4 animate-pulse">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-400 to-amber-600 shadow-2xl shadow-amber-500/20">
              <span className="text-4xl font-black tracking-tighter text-[#14121D]">
                K
              </span>
            </div>
            <div className="text-center">
              <h1 className="text-xl font-extrabold tracking-wide text-white">
                Klipra<span className="text-amber-400">Reels</span>
              </h1>
              <p className="mt-0.5 text-[11px] font-medium tracking-[0.25em] text-white/45 uppercase">
                Short Drama
              </p>
            </div>
          </div>
        </div>
      )}
      {children}
    </>
  );
}
