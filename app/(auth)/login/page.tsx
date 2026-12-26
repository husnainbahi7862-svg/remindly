"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

const field =
  "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-sm outline-none transition-shadow focus:border-secondary focus:ring-2 focus:ring-secondary-container";

export default function LoginPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      const out = await res.json();
      if (!res.ok) {
        if (out.needsVerify) {
          sessionStorage.setItem("verifyEmail", String(data.get("email")));
          await fetch("/api/auth/resend", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: data.get("email") }),
          });
          router.push("/verify");
          return;
        }
        setError(out.message || "Something went wrong.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not reach the server.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <h2 className="font-display text-2xl font-bold">Welcome back</h2>
      <p className="mt-1 text-sm text-on-surface-variant">Sign in to see your reminders.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Email address</span>
          <input required name="email" type="email" placeholder="you@example.com" className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="flex items-center justify-between"><span className="font-medium">Password</span><Link href="/forgot-password" className="text-xs font-medium text-secondary hover:underline">Forgot password?</Link></span>
          <div className="relative">
            <input
              required
              name="password"
              type={show ? "text" : "password"}
              placeholder="Your password"
              className={`${field} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-outline transition-colors hover:text-on-surface"
              aria-label="Show or hide password"
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {error && <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-secondary disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-on-surface-variant">
        Do not have an account?{" "}
        <Link href="/register" className="font-medium text-secondary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}


