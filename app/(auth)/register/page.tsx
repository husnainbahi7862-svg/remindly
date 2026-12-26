"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

const field =
  "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-sm outline-none transition-shadow focus:border-secondary focus:ring-2 focus:ring-secondary-container";

export default function RegisterPage() {
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const password = String(data.get("password"));
    const confirm = String(data.get("confirm"));
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: data.get("firstName"),
          lastName: data.get("lastName"),
          email: data.get("email"),
          phone: data.get("phone"),
          password,
        }),
      });
      const out = await res.json();
      if (!res.ok) {
        setError(out.message || "Something went wrong.");
        setLoading(false);
        return;
      }
      sessionStorage.setItem("verifyEmail", String(data.get("email")));
      router.push("/verify");
    } catch {
      setError("Could not reach the server.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <h2 className="font-display text-2xl font-bold">Create your account</h2>
      <p className="mt-1 text-sm text-on-surface-variant">It takes less than a minute.</p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">First name</span>
            <input required name="firstName" placeholder="First name" className={field} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Last name</span>
            <input required name="lastName" placeholder="Last name" className={field} />
          </label>
        </div>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Email address</span>
          <input required name="email" type="email" placeholder="you@example.com" className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Phone number (optional)</span>
          <input name="phone" type="tel" placeholder="+92..." className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Password</span>
          <div className="relative">
            <input
              required
              name="password"
              type={show ? "text" : "password"}
              placeholder="Min. 8 characters"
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
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Confirm password</span>
          <input
            required
            name="confirm"
            type={show ? "text" : "password"}
            placeholder="Repeat password"
            className={field}
          />
        </label>

        {error && <p className="rounded-lg bg-error-container px-3 py-2 text-sm text-error">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-secondary disabled:opacity-60"
        >
          {loading ? "Sending code..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-on-surface-variant">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-secondary hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
