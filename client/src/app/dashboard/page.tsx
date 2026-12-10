
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Organization = {
  id: string;
  name: string;
  email: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("kauthik_token");
    const stored = localStorage.getItem("kauthik_organization");

    if (!token || !stored) {
      router.replace("/login");
      return;
    }

    try {
      setOrganization(JSON.parse(stored) as Organization);
    } catch {
      localStorage.removeItem("kauthik_token");
      localStorage.removeItem("kauthik_organization");
      router.replace("/login");
    } finally {
      setChecking(false);
    }
  }, [router]);

  function logout() {
    localStorage.removeItem("kauthik_token");
    localStorage.removeItem("kauthik_organization");
    router.replace("/login");
  }

  if (checking || !organization) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading your workspace...
      </main>
    );
  }

  const stats = [
    { label: "Total events", value: "0", icon: "◫" },
    { label: "Active events", value: "0", icon: "◉" },
    { label: "Registrations", value: "0", icon: "♧" },
    { label: "Upcoming events", value: "0", icon: "▦" },
  ];

  return (
    <main className="min-h-screen bg-slate-50 md:flex">
      <aside className="flex w-full flex-col bg-slate-950 px-5 py-6 text-white md:min-h-screen md:w-64">
        <Link href="/dashboard" className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold">
            K
          </div>
          <span className="text-xl font-bold">
            Kauthik<span className="text-indigo-400">.</span>
          </span>
        </Link>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold"
          >
            <span>◫</span> Overview
          </Link>
          <Link
            href="/events"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            <span>▦</span> My Events
          </Link>
        </nav>

        <div className="mt-auto hidden border-t border-slate-800 pt-5 md:block">
          <p className="truncate px-3 text-sm font-semibold">
            {organization.name}
          </p>
          <p className="truncate px-3 pt-1 text-xs text-slate-500">
            {organization.email}
          </p>
          <button
            onClick={logout}
            className="mt-4 w-full rounded-xl px-3 py-2 text-left text-sm text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            ↪ Sign out
          </button>
        </div>
      </aside>

      <section className="min-w-0 flex-1 px-5 py-8 md:px-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Workspace / Overview</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Welcome back, {organization.name}.
            </p>
          </div>

          <Link
            href="/events/new"
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            + Create event
          </Link>
        </header>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">
                  {stat.icon}
                </span>
              </div>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Your workspace overview
              </p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">Your events</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Create and manage your upcoming events.
                </p>
              </div>
              <Link
                href="/events"
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                View all
              </Link>
            </div>

            <div className="py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600">
                ▦
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                No events yet
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                Your events will appear here. Create your first event to get
                started.
              </p>
              <Link
                href="/events/new"
                className="mt-5 inline-flex rounded-xl border border-indigo-200 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                Create your first event
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-bold text-slate-900">Quick actions</h2>
            <p className="mt-1 text-sm text-slate-500">
              Get started with Kauthik.
            </p>

            <div className="mt-6 space-y-3">
              <Link
                href="/events/new"
                className="block rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50"
              >
                <p className="text-sm font-semibold text-slate-900">
                  + Create an event
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Set up your next event.
                </p>
              </Link>
              <Link
                href="/events"
                className="block rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50"
              >
                <p className="text-sm font-semibold text-slate-900">
                  Manage events
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  View your event workspace.
                </p>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-slate-200 py-5 text-xs text-slate-400">
          <span>© 2026 Kauthik</span>
          <button onClick={logout} className="hover:text-slate-700 md:hidden">
            Sign out
          </button>
          <span>Event management, simplified.</span>
        </div>
      </section>
    </main>
  );
}
