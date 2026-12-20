"use client";

import { useState } from "react";
import KlipraLogo from "./KlipraLogo";
import { supabase } from "@/lib/supabase";

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;

    setLoading(true);
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email: cleanEmail,
      options: { shouldCreateUser: true },
    });
    setLoading(false);

    if (otpError) {
      setError(otpError.message);
      return;
    }

    setStep("otp");
    setInfo("Kode verifikasi 6 digit sudah dikirim ke email kamu.");
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanOtp = otp.trim();
    if (cleanOtp.length < 6) {
      setError("Masukkan 6 digit kode dari email.");
      return;
    }

    setLoading(true);
    const { data, error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: cleanOtp,
      type: "email",
    });
    setLoading(false);

    if (verifyError || !data.session) {
      setError(verifyError?.message || "Kode salah atau sudah kedaluwarsa.");
      return;
    }

    localStorage.setItem("klipra_logged_in", "1");
    localStorage.setItem("klipra_user_email", data.user?.email || email.trim());
    onSuccess();
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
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
        {/* Bagian 1: Logo & Judul */}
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
              {step === "email" ? "Welcome back" : "Cek email kamu"}
            </h2>
            <p className="mt-1 text-sm text-white/55">
              {step === "email"
                ? "Masuk atau daftar untuk mulai menonton"
                : `Masukkan kode 6 digit yang dikirim ke ${email}`}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs font-medium text-red-300">
            {error}
          </div>
        )}
        {info && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
            {info}
          </div>
        )}

        {/* Bagian 2: Form Email / OTP */}
        {step === "email" ? (
          <form onSubmit={handleSendOtp} className="space-y-3.5">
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
              {loading ? "Mengirim kode..." : "Kirim Kode Verifikasi"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-white/70">
                Kode Verifikasi (6 digit)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="w-full rounded-xl border border-white/10 bg-[#1B1826] px-4 py-3 text-center text-lg font-bold tracking-[0.4em] text-white placeholder-white/25 outline-none transition focus:border-amber-400/70"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 py-3.5 text-sm font-extrabold text-[#14121D] shadow-lg shadow-amber-500/20 transition active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? "Memverifikasi..." : "Verifikasi & Masuk"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError("");
                setInfo("");
              }}
              className="w-full text-center text-xs font-semibold text-white/55 hover:text-amber-400"
            >
              Ganti alamat email
            </button>
          </form>
        )}

        {/* Pemisah */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-medium text-white/40">or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Bagian 3: Tombol Google */}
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
