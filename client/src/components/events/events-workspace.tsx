"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { OrganizationProfile } from "@/hooks/use-organization-session";

export function EventsWorkspace({
  organization,
  children,
}: {
  organization: OrganizationProfile;
  children: ReactNode;
}) {
  const router = useRouter();

  function signOut() {
    localStorage.removeItem("kauthik_token");
    localStorage.removeItem("kauthik_organization");
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8] text-[#172B3A] md:flex">
      <aside className="flex w-full flex-col border-b border-[#172B3A]/10 bg-[#172B3A] px-5 py-5 text-white md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:px-6 md:py-7">
        <Link href="/dashboard" className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E47B59] text-lg font-bold">
            K
          </span>
          <span className="text-xl font-bold tracking-tight">
            Kauthik<span className="text-[#E47B59]">.</span>
          </span>
        </Link>

        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">
          Workspace
        </p>
        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          <Link
            href="/dashboard"
            className="rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            Overview
          </Link>
          <Link
            href="/events"
            className="rounded-xl bg-white/10 px-3 py-3 text-sm font-semibold text-white"
          >
            My events
          </Link>
        </nav>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4 md:mt-auto md:block">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {organization.name}
            </p>
            <p className="truncate pt-1 text-xs text-white/50">
              {organization.email}
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-white/65 transition hover:bg-white/10 hover:text-white md:mt-3 md:w-full md:text-left"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

export function EventPageLoading({ label = "Loading your events..." }: { label?: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F0E8] px-6 text-sm font-medium text-[#78838A]">
      <span className="flex items-center gap-3">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#E47B59]/25 border-t-[#E47B59]" />
        {label}
      </span>
    </main>
  );
}
