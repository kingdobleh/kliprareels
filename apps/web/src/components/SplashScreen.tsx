"use client";

import { useEffect, useState } from "react";
import KlipraLogo from "./KlipraLogo";

export type SplashStyle = "scale" | "draw" | "circular" | "liquid" | "shared" | "curtain";

export default function SplashScreen({
  children,
  style = "circular",
}: {
  children: React.ReactNode;
  style?: SplashStyle;
}) {
  const [phase, setPhase] = useState<"show" | "reveal" | "done">("show");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("reveal"), 1150);
    const t2 = setTimeout(() => setPhase("done"), 1750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const overlayClass =
    style === "circular"
      ? phase === "reveal"
        ? "[clip-path:circle(0%_at_50%_50%)]"
        : "[clip-path:circle(150%_at_50%_50%)]"
      : style === "curtain"
      ? phase === "reveal"
        ? "-translate-y-full"
        : "translate-y-0"
      : phase === "reveal"
      ? "opacity-0 scale-110 pointer-events-none"
      : "opacity-100 scale-100";

  return (
    <>
      <style jsx global>{`
        @keyframes klipraDraw {
          to {
            stroke-dashoffset: 0;
          }
        }
        @keyframes klipraPop {
          from {
            opacity: 0;
            transform: scale(0.75);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
      {phase !== "done" && (
        <div
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#14121D] transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${overlayClass}`}
        >
          <div className="flex flex-col items-center gap-3.5">
            <KlipraLogo size={76} draw={true} />
            <div className="text-center">
              <h1 className="text-xl font-extrabold tracking-tight text-white">
                Klipra<span className="text-amber-400">Reels</span>
              </h1>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/45">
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
