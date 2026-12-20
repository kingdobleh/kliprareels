"use client";

import { useState } from "react";
import KlipraLogo from "./KlipraLogo";
import { supabase } from "@/lib/supabase";

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    setLoading(true);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo:
          typeof window !== "undefined"
            ? window.location.origin
            : "https://kliprareels.vercel.app",
      },
    });
    setLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }

    setSent(true);
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo:
          typeof window !== "undefined"
            ? window.location.origin
            : "https://kliprareels.vercel.app",
      },
    });
    setLoading(false);
    if (oauthError) {
      setError(oauthError.message);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#110F18] px-5 py-8 text-white">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <KlipraLogo size={46} />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Klipra<span className="text-amber-400">Reels</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/45">
                Short Drama
              </p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white">
              {sent ? "Cek kotak masuk kamu" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-white/55">
              {sent
                ? `Kami sudah mengirim link masuk ke ${email}. Klik link tersebut untuk langsung masuk.`
                : "Masuk atau daftar untuk mulai menonton"}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300">
            {error}
          </div>
        )}

        {!sent ? (
          <form onSubmit={handleSendMagicLink} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/70">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@gmail.com"
                className="w-full rounded-xl border border-white/10 bg-[#1B1826] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400/70"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 py-3.5 text-sm font-extrabold text-[#14121D] shadow-lg shadow-amber-500/20 transition active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? "Mengirim link..." : "Kirim Link Masuk"}
            </button>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300">
              Link verifikasi sudah dikirim! Kalau belum muncul di Kotak Masuk, cek folder Spam.
            </div>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setError("");
              }}
              className="w-full rounded-xl border border-white/10 bg-[#1B1826] py-3 text-xs font-semibold text-white/75 hover:text-amber-400"
            >
              Ganti alamat email
            </button>
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-medium text-white/40">or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/12 bg-[#1B1826] py-3 text-sm font-bold text-white transition hover:bg-white/5 active:scale-[0.98] disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24">
            <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.5-5.5 3.5-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" />
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
