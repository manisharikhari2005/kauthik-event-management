"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Ticket,
  UsersRound,
} from "lucide-react";
import { EventPageLoading } from "@/components/events/events-workspace";
import { EventPhoto } from "@/components/events/event-photo";
import { ApiError } from "@/lib/api-client";
import { formatEventDate } from "@/lib/event-datetime";
import { getPublicEvent } from "@/services/platform.service";
import type { PublicEvent } from "@/types";

export default function PublicEventPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<PublicEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPublicEvent(slug)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof ApiError
              ? reason.message
              : "This event page could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <EventPageLoading label="Loading event page..." />;
  if (error || !data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F0E8] px-5">
        <div className="max-w-md rounded-3xl border border-[#172B3A]/10 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#172B3A]">Event unavailable</h1>
          <p className="mt-3 text-sm leading-6 text-[#78838A]">
            {error || "This event is not available for public viewing."}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white"
          >
            Go to Kauthik
          </Link>
        </div>
      </main>
    );
  }

  const { event, ticketCategories, landingPage } = data;
  const openCategories = ticketCategories.filter(
    (category) => category.registrationOpen,
  );
  const heading = landingPage?.heading || event.title;
  const description =
    landingPage?.description || event.description || "Join us for this event.";

  return (
    <main
      className="min-h-screen bg-[#F5F0E8] text-[#172B3A]"
      style={
        landingPage
          ? {
              backgroundColor: landingPage.theme.background,
              color: landingPage.theme.text,
            }
          : undefined
      }
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="text-xl font-extrabold tracking-tight">
          Kauthik<span className="text-[#E47B59]">.</span>
        </Link>
        <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#56636a]">
          Public event
        </span>
      </nav>

      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <section className="relative min-h-[270px] overflow-hidden rounded-[2rem] bg-[#172B3A] sm:min-h-[280px]">
          <EventPhoto
            src={event.bannerUrl}
            category={event.category}
            alt={`${event.title} event banner`}
            cover
            variant="hero"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#172B3A]/95 via-[#172B3A]/70 to-[#172B3A]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/85 via-[#172B3A]/25 to-[#172B3A]/10" />
          <div className="relative flex min-h-[270px] flex-col justify-end p-6 sm:min-h-[280px] sm:p-10">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur">
                {event.category || "Event"}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold capitalize text-white backdrop-blur">
                {event.status}
              </span>
            </div>
            <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              {heading}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              {description}
            </p>
            <Link
              href={`/e/${event.slug}/register`}
              style={
                landingPage
                  ? { backgroundColor: landingPage.theme.accent }
                  : undefined
              }
              className="mt-7 inline-flex w-fit items-center gap-2 rounded-xl bg-[#E47B59] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#d96d4c]"
            >
              Register now <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Info icon={<CalendarDays size={18} />} label="Starts">
            {formatEventDate(event.startAt, event.timezone)}
          </Info>
          <Info icon={<Clock3 size={18} />} label="Ends">
            {formatEventDate(event.endAt, event.timezone)}
          </Info>
          <Info icon={<MapPin size={18} />} label="Venue">
            {event.venue || event.location || "Online"}
          </Info>
          <Info icon={<UsersRound size={18} />} label="Organizer">
            {event.organizerName || "Event organizer"}
          </Info>
        </div>

        {landingPage?.highlights.length ? (
          <section className="mt-10">
            <h2 className="text-xl font-bold">Highlights</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {landingPage.highlights.map((highlight) => (
                <p
                  key={highlight}
                  className="rounded-2xl border border-[#172B3A]/10 bg-white p-4 text-sm font-semibold"
                >
                  {highlight}
                </p>
              ))}
            </div>
          </section>
        ) : null}

        {landingPage?.sections.map((section) => (
          <section
            key={section.id}
            id={section.type}
            className="mt-10 scroll-mt-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E47B59]">
              {section.type}
            </p>
            <h2 className="mt-2 text-2xl font-bold">{section.title}</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 opacity-80">
              {section.content}
            </p>
          </section>
        ))}

        <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.8fr]">
          <article className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold">About this event</h2>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#56636a]">
              {event.description || "More event details will be shared soon."}
            </p>
            <div className="mt-7 grid gap-4 border-t border-[#172B3A]/10 pt-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#78838A]">
                  Format
                </p>
                <p className="mt-1 text-sm font-semibold capitalize">
                  {event.eventMode}
                  {event.eventMode === "online" && event.location
                    ? ` · ${event.location}`
                    : ""}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#78838A]">
                  Contact
                </p>
                <p className="mt-1 break-all text-sm font-semibold">
                  {event.contactEmail || "Contact organizer"}
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-3xl bg-[#172B3A] p-6 text-white shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E47B59]/20 text-[#E47B59]">
                <Ticket size={21} />
              </span>
              <div>
                <h2 className="text-xl font-bold">Tickets</h2>
                <p className="text-sm text-white/60">
                  {openCategories.length
                    ? "Choose a category when you register."
                    : "Registration is currently unavailable."}
                </p>
              </div>
            </div>
            {ticketCategories.length ? (
              <div className="mt-6 space-y-3">
                {ticketCategories.map((category) => (
                  <div
                    key={category.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{category.name}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[#f2a58c]">
                        Free
                      </p>
                      {category.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-white/65">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                      {category.registrationOpen
                        ? `${category.remainingCapacity} available`
                        : category.remainingCapacity === 0
                          ? "Sold out"
                          : "Closed"}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-6 rounded-2xl bg-white/10 p-4 text-sm text-white/70">
                Ticket categories have not been published yet.
              </p>
            )}
            <Link
              href={`/e/${event.slug}/register`}
              style={
                landingPage
                  ? { backgroundColor: landingPage.theme.accent }
                  : undefined
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E47B59] px-5 py-3 text-sm font-bold transition hover:bg-[#d96d4c]"
            >
              Register now <ArrowRight size={16} />
            </Link>
          </article>
        </section>
      </div>
    </main>
  );
}

function Info({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: string;
}) {
  return (
    <div className="rounded-2xl border border-[#172B3A]/10 bg-white p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#78838A]">
        <span className="text-[#E47B59]">{icon}</span>
        {label}
      </p>
      <p className="mt-2 text-sm font-semibold text-[#172B3A]">{children}</p>
    </div>
  );
}
