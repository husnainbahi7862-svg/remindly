"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setEmail(sessionStorage.getItem("verifyEmail") ?? "");
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  function setDigit(i: number, v: string) {
    const d = v.replace(/\D/g, "").slice(-1);
    setCode((prev) => prev.map((c, idx) => (idx === i ? d : c)));
    if (d && i < 5) refs.current[i + 1]?.focus();
  }

  function onKeyDown(i: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus();
  }

  function onPaste(e: React.ClipboardEvent) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    setCode(Array.from({ length: 6 }, (_, i) => text[i] ?? ""));
    refs.current[Math.min(text.length, 5)]?.focus();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setInfo("");
    if (!email) {
      setError("Email not found. Please register again.");
      return;
    }
    if (code.join("").length < 6) {
      setError("Please enter all 6 digits.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: code.join("") }),
      });
      const out = await res.json();
      if (!res.ok) {
        setError(out.message || "Something went wrong.");
        setLoading(false);
        return;
      }
      sessionStorage.removeItem("verifyEmail");
      router.push("/dashboard");
    } catch {
      setError("Could not reach the server.");
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    setInfo("");
    try {
      const res = await fetch("/api/auth/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const out = await res.json();
      if (!res.ok) {
        setError(out.message || "Something went wrong.");
        return;
      }
      setInfo(out.message);
      setSeconds(30);
    } catch {
      setError("Could not reach the server.");
    }
  }

  return (
    <div className="w-full max-w-sm text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-secondary">
        <MailCheck size={28} />
      </span>
      <h2 className="mt-4 font-display text-2xl font-bold">Check your email</h2>
      <p className="mt-1 text-sm text-on-surface-variant">
        We sent a 6-digit code to {email || "your email"}. It expires in 10 minutes. Please check your spam
        folder too.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="flex justify-center gap-2" onPaste={onPaste}>
          {code.map((c, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={c}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              inputMode="numeric"
              maxLength={1}
              className="h-12 w-11 rounded-lg border border-outline-variant bg-white text-center font-mono text-xl outline-none transition-shadow focus:border-secondary focus:ring-2 focus:ring-secondary-container"
              aria-label={`Digit ${i + 1}`}
            />
          ))}
        </div>

        {error && <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}
        {info && <p className="rounded-lg bg-success-container px-3 py-2 text-sm text-success">{info}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-secondary disabled:opacity-60"
        >
          {loading ? "Checking..." : "Verify email"}
        </button>
      </form>

      <div className="mt-6 text-sm text-on-surface-variant">
        {seconds > 0 ? (
          <p>Resend code in {seconds}s</p>
        ) : (
          <button onClick={resend} className="font-medium text-secondary hover:underline">
            Resend code
          </button>
        )}
        <p className="mt-3">
          <Link href="/login" className="hover:underline">
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}

