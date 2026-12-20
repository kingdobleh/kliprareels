"use client";

import { useState } from "react";
import KlipraLogo from "./KlipraLogo";

export default function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem("klipra_logged_in", "1");
      localStorage.setItem("klipra_user_email", email.trim());
      setLoading(false);
      onSuccess();
    }, 600);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      localStorage.setItem("klipra_logged_in", "1");
      localStorage.setItem("klipra_user_email", "google-user@gmail.com");
      setLoading(false);
      onSuccess();
    }, 500);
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
              Welcome back
            </h2>
            <p className="mt-1 text-sm text-white/55">Log in to continue</p>
          </div>
        </div>

        {/* Bagian 2: Form Email & Password */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-white/10 bg-[#1B1826] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400/70"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-white/70">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/10 bg-[#1B1826] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-amber-400/70"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => alert("Fitur reset password akan aktif setelah terhubung ke Supabase.")}
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 py-3.5 text-sm font-extrabold text-[#14121D] shadow-lg shadow-amber-500/20 transition active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Log in"}
          </button>
        </form>

        {/* Pemisah */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs font-medium text-white/40">or</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        {/* Bagian 3: Tombol Google & Apple */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/12 bg-[#1B1826] py-3 text-sm font-bold text-white transition hover:bg-white/5 active:scale-[0.98]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.5-5.5 3.5-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" />
            </svg>
            Continue with Google
          </button>

          <button
            type="button"
            onClick={() => alert("Login Apple akan aktif saat rilis iOS.")}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/12 bg-[#1B1826] py-3 text-sm font-bold text-white transition hover:bg-white/5 active:scale-[0.98]"
          >
            <svg className="h-4 w-4 fill-white" viewBox="0 0 24 24">
              <path d="M16.365 1.43c0 1.14-.42 2.2-1.22 3.01-.85.85-2.06 1.51-3.22 1.41-.14-1.1.41-2.25 1.17-3.03.85-.87 2.13-1.5 3.27-1.39zM20.6 17.11c-.56 1.28-.83 1.85-1.55 2.98-1 1.57-2.42 3.53-4.18 3.55-1.56.01-1.97-1.01-4.09-1-2.12.01-2.57 1.02-4.13 1-1.76-.02-3.1-1.79-4.1-3.36-2.81-4.42-3.1-9.61-1.37-12.37 1.23-1.96 3.17-3.11 5.01-3.11 1.86 0 3.03 1.02 4.57 1.02 1.49 0 2.4-1.02 4.56-1.02 1.63 0 3.36.89 4.59 2.42-4.03 2.21-3.37 7.97.59 9.89z" />
            </svg>
            Continue with Apple
          </button>
        </div>

        <p className="text-center text-xs text-white/50">
          New here?{" "}
          <button
            type="button"
            onClick={() => alert("Masukkan email resmi di atas untuk daftar akun baru.")}
            className="font-bold text-amber-400 hover:underline"
          >
            Create account
          </button>
        </p>
      </div>
    </div>
  );
}
