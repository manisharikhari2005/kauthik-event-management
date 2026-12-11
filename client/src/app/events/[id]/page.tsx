"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  Clock3,
  ExternalLink,
  Globe2,
  Mail,
  MapPin,
  Pencil,
  Ticket,
  UsersRound,
} from "lucide-react";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { EventPhoto } from "@/components/events/event-photo";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import { formatEventDate } from "@/lib/event-datetime";
import { getEvent } from "@/services/events.service";
import type { EventRecord } from "@/types";

export default function EventDetailsPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { session, checking } = useOrganizationSession();
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    let active = true;

    getEvent(session.token, eventId)
      .then((result) => {
        if (active) setEvent(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof ApiError
              ? reason.message
              : "We could not load this event. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [eventId, session]);

  if (checking || !session || loading) {
    return <EventPageLoading label="Loading event details..." />;
  }

  return (
    <EventsWorkspace organization={session.organization}>
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#78838A]">
            <Link href="/events" className="hover:text-[#172B3A]">
              My events
            </Link>
            <span className="mx-1.5">/</span> Details
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl">
            Event details
          </h1>
        </div>
        {event && (
          <Link
            href={`/events/${event.id}/edit`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E47B59] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d96d4c]"
          >
              <Pencil size={16} /> Edit event
          </Link>
        )}
      </header>

      {error || !event ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center"
        >
          <p className="font-semibold text-red-800">
            {error || "Event not found."}
          </p>
          <Link
            href="/events"
            className="mt-4 inline-flex rounded-lg border border-[#172B3A]/15 px-4 py-2 text-sm font-semibold text-[#172B3A] hover:bg-[#F5F0E8]"
          >
            Back to events
          </Link>
        </div>
      ) : (
        <article className="overflow-hidden rounded-3xl border border-[#172B3A]/10 bg-white shadow-sm">
          <div className="relative flex min-h-[250px] items-end overflow-hidden bg-[#172B3A] sm:min-h-[255px] lg:min-h-[270px]">
            <EventPhoto
              src={event.bannerUrl}
              category={event.category}
              alt={`${event.title} event banner`}
              cover
              variant="hero"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#172B3A]/95 via-[#172B3A]/65 to-[#172B3A]/15" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#172B3A]/75 via-transparent to-[#172B3A]/10" />
            <div className="relative w-full p-6 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold capitalize text-white backdrop-blur">
                  {event.status}
                </span>
                {event.category && (
                  <span className="rounded-full border border-white/20 bg-[#172B3A]/25 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur">
                    {event.category}
                  </span>
                )}
              </div>
              <h2 className="mt-4 max-w-4xl break-words text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {event.title}
              </h2>
              <p className="mt-2 text-sm text-white/70">/{event.slug}</p>
            </div>
          </div>

          <div className="p-5 sm:p-8 lg:p-10">
            <div className="mt-8 grid gap-3 border-y border-[#172B3A]/10 py-6 sm:grid-cols-2 lg:grid-cols-4">
              <Detail label="Starts" icon={<CalendarDays size={17} />}>
                {formatEventDate(event.startAt, event.timezone)}
              </Detail>
              <Detail label="Ends" icon={<Clock3 size={17} />}>
                {formatEventDate(event.endAt, event.timezone)}
              </Detail>
              <Detail label="Timezone" icon={<Globe2 size={17} />}>
                {event.timezone}
              </Detail>
              <Detail label="Format" icon={<Ticket size={17} />}>
                {event.eventMode === "online" ? "Online" : "In person"}
              </Detail>
              <Detail label="Venue" icon={<MapPin size={17} />}>
                {event.venue || "Not specified"}
              </Detail>
              <Detail label="Location" icon={<MapPin size={17} />}>
                {event.location || "Not specified"}
              </Detail>
              <Detail label="Organizer" icon={<UsersRound size={17} />}>
                {event.organizerName || "Not specified"}
              </Detail>
              <Detail label="Contact" icon={<Mail size={17} />}>
                {event.contactEmail || "Not specified"}
              </Detail>
            </div>

            <section className="mt-7">
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-[#78838A]">
                About this event
              </h3>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#172B3A]">
                {event.description || "No description has been added."}
              </p>
            </section>

            <section className="mt-8">
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-[#78838A]">
                Event workspace
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <WorkspaceLink
                  href={`/events/${event.id}/tickets`}
                  icon={<Ticket size={18} />}
                  title="Tickets"
                  description="Categories and capacity"
                />
                <WorkspaceLink
                  href={`/events/${event.id}/registration-form`}
                  icon={<ClipboardList size={18} />}
                  title="Registration form"
                  description="Customize attendee questions"
                />
                <WorkspaceLink
                  href={`/events/${event.id}/attendees`}
                  icon={<ChartNoAxesCombined size={18} />}
                  title="Attendees"
                  description="Registrations and CSV export"
                />
                <WorkspaceLink
                  href={`/events/${event.id}/landing-page`}
                  icon={<Globe2 size={18} />}
                  title="Landing page"
                  description="Edit the event page content"
                />
              </div>
            </section>

            {event.status === "published" && (
              <Link
                href={`/e/${event.slug}`}
                target="_blank"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#172B3A]/15 px-4 py-2.5 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F5F0E8]"
              >
                <ExternalLink size={16} /> View public event page
              </Link>
            )}

            <div className="mt-8 border-t border-[#172B3A]/10 pt-5">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#172B3A] hover:text-[#b95637]"
              >
                <ArrowLeft size={16} /> Back to all events
              </Link>
            </div>
          </div>
        </article>
      )}
    </EventsWorkspace>
  );
}

function Detail({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: string;
}) {
  return (
    <div className="rounded-2xl bg-[#F5F0E8]/75 p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#78838A]">
        <span className="text-[#E47B59]">{icon}</span>
        {label}
      </p>
      <p className="mt-1.5 break-words text-sm font-semibold text-[#172B3A]">
        {children}
      </p>
    </div>
  );
}

function WorkspaceLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-[#172B3A]/10 p-4 transition hover:-translate-y-0.5 hover:border-[#E47B59]/50 hover:bg-[#F5F0E8]/70"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E47B59]/15 text-[#a9482c]">
        {icon}
      </span>
      <span className="mt-3 block text-sm font-bold text-[#172B3A]">
        {title}
      </span>
      <span className="mt-1 block text-xs text-[#78838A]">{description}</span>
    </Link>
  );
}
