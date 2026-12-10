
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiRequest, ApiError } from "@/lib/api-client";

type AuthMode = "login" | "signup";

type AuthResponse = {
  token: string;
  organization: {
    id: string;
    name: string;
    email: string;
  };
};

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isSignup = mode === "signup";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);

    const body = {
      ...(isSignup ? { name: formData.get("name") as string } : {}),
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    try {
      const result = await apiRequest<AuthResponse>(
        `/auth/${mode === "signup" ? "signup" : "login"}`,
        { method: "POST", body },
      );

      localStorage.setItem("kauthik_token", result.token);
      localStorage.setItem(
        "kauthik_organization",
        JSON.stringify(result.organization),
      );

      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
          K
        </div>
        <span className="text-2xl font-bold tracking-tight text-slate-900">
          Kauthik<span className="text-indigo-600">.</span>
        </span>
      </Link>

      <div className="mb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
          Event management, simplified
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {isSignup ? "Create your organization" : "Welcome back"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {isSignup
            ? "Start creating and managing memorable events with Kauthik."
            : "Sign in to manage your events and registrations."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {isSignup && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Organization name
            </label>
            <input
              name="name"
              required
              minLength={2}
              maxLength={120}
              placeholder="e.g. Kauthik Events"
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Work email
          </label>
          <input
            name="email"
            type="email"
            required
            placeholder="you@organization.com"
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Password
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            placeholder="At least 8 characters"
            className={inputClass}
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Please wait..."
            : isSignup
              ? "Create account"
              : "Sign in"}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-slate-500">
        {isSignup ? "Already have an account?" : "New to Kauthik?"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-indigo-600 hover:text-indigo-800"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>

      <p className="mt-12 text-center text-xs text-slate-400">
        © 2026 Kauthik. Event management made simple.
      </p>
    </div>
  );
}
