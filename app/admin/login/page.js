
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError) {
      setError(loginError.message);
      setLoading(false);
      return;
    }

    const { data: adminCheck, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError || !adminCheck) {
      await supabase.auth.signOut();
      setError(
        "This account is not authorised as an administrator."
      );
      setLoading(false);
      return;
    }

    router.replace("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#F7F8F6] px-4 py-10 flex items-center justify-center">

      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-bold tracking-tight text-[#123D3A]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123D3A] text-white">
              C
            </span>
            CivicLens
          </a>

          <p className="mt-3 text-sm text-[#718079]">
            Independent neighbourhood civic reporting
          </p>
        </div>

        {/* Login card */}
        <div className="rounded-3xl border border-[#E3EAE4] bg-white p-7 shadow-sm sm:p-9">

          <div className="mb-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDF5EF] text-xl">
              🔐
            </div>

            <h1 className="text-2xl font-bold text-[#172A35]">
              Administrator Login
            </h1>

            <p className="mt-2 text-sm leading-6 text-[#718079]">
              Sign in to manage civic reports and monitor
              neighbourhood issue updates.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344B40]">
                Email address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                required
                className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-4 py-3 text-sm text-[#172A35] outline-none transition placeholder:text-[#A0AAA3] focus:border-[#16877B] focus:ring-2 focus:ring-[#16877B]/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#344B40]">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="w-full rounded-xl border border-[#DCE7DF] bg-[#F8FAF8] px-4 py-3 text-sm text-[#172A35] outline-none transition placeholder:text-[#A0AAA3] focus:border-[#16877B] focus:ring-2 focus:ring-[#16877B]/10"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#123D3A] px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B5750] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to Dashboard →"}
            </button>

          </form>

          <div className="mt-6 border-t border-[#E8EEE9] pt-5 text-center">
            <p className="text-xs leading-5 text-[#8A9890]">
              Restricted access. Only authorised CivicLens
              administrators can sign in.
            </p>
          </div>

        </div>

        <div className="mt-6 text-center">
          <a
            href="/"
            className="text-sm font-medium text-[#718079] transition hover:text-[#16877B]"
          >
            ← Return to homepage
          </a>
        </div>

      </div>
    </main>
  );
}
