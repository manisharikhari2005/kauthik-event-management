
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            K
          </span>
          <span className="text-xl font-bold text-slate-900">
            Kauthik<span className="text-indigo-600">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-5">
          <Link
            href="/login"
            className="text-sm font-semibold text-slate-700 hover:text-indigo-600"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Get started
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <span className="inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
            One platform. Every event.
          </span>

          <h1 className="mt-7 text-5xl font-bold leading-tight tracking-tight text-slate-950 sm:text-6xl">
            Bring your events
            <span className="block text-indigo-600">to life.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">
            Create beautiful event pages, manage registrations, organize
            attendees and keep every detail in one place with Kauthik.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-xl bg-indigo-600 px-7 py-4 text-sm font-semibold text-white shadow-xl shadow-indigo-200 hover:bg-indigo-700"
            >
              Create your organization →
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 px-7 py-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>

          <p className="mt-6 text-xs text-slate-400">
            Simple event management for organizations and communities.
          </p>
        </div>

        <div className="rounded-3xl bg-slate-950 p-5 shadow-2xl shadow-indigo-100 sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-800 pb-5">
            <div>
              <p className="text-xs text-slate-400">KAUTHIK WORKSPACE</p>
              <h2 className="mt-1 text-lg font-bold text-white">
                Event overview
              </h2>
            </div>
            <span className="rounded-lg bg-indigo-500/20 px-3 py-2 text-xs font-semibold text-indigo-300">
              Dashboard
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              ["Total events", "12"],
              ["Registrations", "486"],
              ["Active events", "04"],
              ["Upcoming", "03"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-slate-900 p-5">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-3 text-3xl font-bold text-white">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl bg-slate-900 p-5">
            <p className="text-sm font-semibold text-white">Everything in one place</p>
            <div className="mt-4 space-y-4">
              {[
                ["Create event pages", "01"],
                ["Collect registrations", "02"],
                ["Manage participants", "03"],
              ].map(([label, number]) => (
                <div key={number} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/20 text-xs font-bold text-indigo-300">
                    {number}
                  </span>
                  <span className="text-sm text-slate-300">{label}</span>
                  <span className="ml-auto text-indigo-400">✓</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100 px-6 py-7 text-center text-xs text-slate-400">
        © 2026 Kauthik. Built for better events.
      </footer>
    </main>
  );
}
