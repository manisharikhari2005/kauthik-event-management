
import Link from "next/link";
import {
  BarChart3,
  ClipboardList,
  LayoutTemplate,
  Menu,
  Ticket,
  UsersRound,
} from "lucide-react";
import { EventPhoto } from "@/components/events/event-photo";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F5F0E8] text-[#172B3A]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-5 md:py-5 lg:px-6 lg:py-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#172B3A] text-xl font-bold text-white">
            K
          </span>
          <span className="text-xl font-bold text-slate-900">
            Kauthik<span className="text-[#E47B59]">.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-3 md:flex lg:gap-5">
          <Link
            href="/login"
            className="text-xs font-semibold text-[#56636a] hover:text-[#a9482c] lg:text-sm"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-[#172B3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#243e50] lg:px-5 lg:py-3 lg:text-sm"
          >
            Get started
          </Link>
        </div>

        <details className="relative md:hidden">
          <summary
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-[#172B3A]/15 bg-white text-[#172B3A] hover:bg-[#F5F0E8] [&::-webkit-details-marker]:hidden"
          >
            <Menu size={20} aria-hidden="true" />
          </summary>
          <div className="absolute right-0 top-full z-50 mt-3 flex min-w-44 flex-col gap-1 rounded-2xl border border-[#172B3A]/10 bg-[#F5F0E8] p-2 shadow-xl shadow-[#172B3A]/15">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#56636a] hover:bg-white hover:text-[#a9482c]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-[#172B3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#243e50]"
            >
              Get started
            </Link>
          </div>
        </details>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-10 lg:grid-cols-2 lg:py-2">
        <div>
          <span className="inline-flex rounded-full border border-[#E47B59]/25 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#a9482c]">
            One platform. Every event.
          </span>

          <h1 className="mt-7 text-5xl font-bold leading-tight tracking-tight text-slate-950 sm:text-6xl">
            Bring your events
            <span className="block text-[#E47B59]">to life.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">
            Create beautiful event pages, manage registrations, organize
            attendees and keep every detail in one place with Kauthik.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-xl bg-[#E47B59] px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-[#E47B59]/20 hover:bg-[#d96d4c]"
            >
              Create your organization
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-[#172B3A]/15 bg-white px-7 py-4 text-sm font-semibold text-[#172B3A] hover:bg-[#F5F0E8]"
            >
              Sign in
            </Link>
          </div>

          <p className="mt-6 text-xs text-[#78838A]">
            Simple event management for organizations and communities.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl bg-[#172B3A] p-5 shadow-2xl shadow-[#172B3A]/15 sm:p-8">
          <div className="relative -mx-5 -mt-5 h-48 overflow-hidden rounded-t-3xl sm:-mx-8 sm:-mt-8">
            <EventPhoto
              category="technology conference"
              alt="A modern conference audience"
              cover
              variant="hero"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#172B3A]/90 via-[#172B3A]/55 to-[#172B3A]/10" />
            <div className="relative flex h-full flex-col justify-end p-5 sm:p-8">
              <p className="text-xs text-white/50">KAUTHIK WORKSPACE</p>
              <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                Your events, organized
              </h2>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              [Ticket, "Ticket categories", "Create free categories and track live capacity."],
              [ClipboardList, "Registration forms", "Collect the attendee details your event needs."],
              [UsersRound, "Attendee management", "Search registrations and export attendee lists."],
              [BarChart3, "Live dashboard", "Review real event and registration activity."],
            ].map(([Icon, label, description]) => (
              <div key={String(label)} className="rounded-2xl bg-white/5 p-4">
                <Icon size={20} className="text-[#E47B59]" />
                <p className="mt-3 text-sm font-bold text-white">{String(label)}</p>
                <p className="mt-1 text-xs leading-5 text-white/55">
                  {String(description)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/5 p-4">
            <LayoutTemplate size={20} className="shrink-0 text-[#E47B59]" />
            <p className="text-sm leading-6 text-white/70">
              Build a branded event page with sections, highlights, and a live preview.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#172B3A]/10 px-6 py-7 text-center text-xs text-[#78838A]">
        © 2026 Kauthik. Built for better events.
      </footer>
    </main>
  );
}
