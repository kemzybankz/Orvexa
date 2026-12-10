"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../../lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.user?.id !== process.env.NEXT_PUBLIC_ADMIN_UID) {
        await supabase.auth.signOut();
        setError("Unauthorized access.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#080f1e] text-white px-5">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold tracking-[6px] text-[#d5ad65]">
            KLOPTIC.
          </h1>

          <p className="text-xs tracking-widest text-slate-400 mt-3">
            EDITORIAL MANAGEMENT SYSTEM
          </p>
        </div>

        <div className="bg-[#101a2c] border border-slate-700 rounded-2xl p-8 shadow-2xl">

          <h2 className="text-2xl font-bold text-center">
            Welcome back
          </h2>

          <p className="text-slate-400 text-sm text-center mt-2 mb-8">
            Sign in to your editorial workspace.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 rounded-lg p-3 mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="block text-sm mb-2">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full bg-[#0b1322] border border-slate-700 rounded-lg p-3 outline-none focus:border-[#d5ad65]"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-[#0b1322] border border-slate-700 rounded-lg p-3 pr-16 outline-none focus:border-[#d5ad65]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-sm text-slate-400"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#d5ad65] hover:bg-[#e5bf7b] text-[#080f1e] font-bold py-3 rounded-lg transition disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in to dashboard"}
            </button>

          </form>

          <p className="text-xs text-slate-500 text-center mt-6">
            Restricted administrator access
          </p>

        </div>

        <p className="text-xs text-center text-slate-500 mt-8">
          © 2026 Kloptic. All rights reserved.
        </p>

      </div>
    </main>
  );
}