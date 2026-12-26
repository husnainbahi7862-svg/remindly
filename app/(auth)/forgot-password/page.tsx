"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

const field =
  "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-sm outline-none transition-shadow focus:border-secondary focus:ring-2 focus:ring-secondary-container";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCode(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const out = await res.json();
      if (!res.ok) {
        setError(out.message || "Something went wrong.");
      } else {
        setInfo(out.message);
        setStep(2);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }

  async function reset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    if (fd.get("password") !== fd.get("confirm")) {
      setError("Both passwords must match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: fd.get("code"), password: fd.get("password") }),
      });
      const out = await res.json();
      if (!res.ok) {
        setError(out.message || "Something went wrong.");
        setLoading(false);
        return;
      }
      router.push("/login");
    } catch {
      setError("Could not reach the server.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary-container text-secondary">
        <KeyRound size={24} />
      </span>
      <h2 className="mt-4 font-display text-2xl font-bold">Forgot your password?</h2>
      <p className="mt-1 text-sm text-on-surface-variant">
        {step === 1
          ? "Enter your email and we will send you a 6-digit code."
          : "Enter the code from your email and choose a new password."}
      </p>

      {step === 1 ? (
        <form onSubmit={sendCode} className="mt-8 space-y-4">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Email address</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={field}
            />
          </label>
          {error && <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-secondary disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send code"}
          </button>
        </form>
      ) : (
        <form onSubmit={reset} className="mt-8 space-y-4">
          {info && <p className="rounded-lg bg-success-container px-3 py-2 text-sm text-success">{info}</p>}
          <label className="block space-y-1 text-sm">
            <span className="font-medium">6-digit code</span>
            <input required name="code" inputMode="numeric" maxLength={6} placeholder="123456" className={`${field} font-mono tracking-widest`} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">New password</span>
            <input required name="password" type="password" placeholder="Min. 8 characters" className={field} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Confirm new password</span>
            <input required name="confirm" type="password" placeholder="Repeat password" className={field} />
          </label>
          {error && <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-secondary disabled:opacity-60"
          >
            {loading ? "Saving..." : "Reset password"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep(1);
              setError("");
              setInfo("");
            }}
            className="w-full text-center text-sm text-on-surface-variant hover:underline"
          >
            Use a different email
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-on-surface-variant">
        <Link href="/login" className="font-medium text-secondary hover:underline">
          Back to login
        </Link>
      </p>
    </div>
  );
}

