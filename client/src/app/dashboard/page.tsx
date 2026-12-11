"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  Plus,
  Ticket,
  UsersRound,
} from "lucide-react";
import { EventPageLoading, EventsWorkspace } from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import { formatEventDate } from "@/lib/event-datetime";
import { getDashboardSummary } from "@/services/platform.service";
import type { DashboardSummary } from "@/types";

export default function DashboardPage() {
  const { session, checking } = useOrganizationSession();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    let active = true;
    getDashboardSummary(session.token)
      .then((result) => {
        if (active) setSummary(result);
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof ApiError
              ? reason.message
              : "We could not load your dashboard.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session]);

  if (checking || !session) {
    return <EventPageLoading label="Loading your workspace..." />;
  }

  const stats = [
    { label: "Total events", value: summary?.totalEvents, icon: CalendarDays },
    {
      label: "Published events",
      value: summary?.publishedEvents,
      icon: ChartNoAxesCombined,
    },
    {
      label: "Registrations",
      value: summary?.totalRegistrations,
      icon: UsersRound,
    },
    {
      label: "Upcoming events",
      value: summary?.upcomingEvents.length,
      icon: Ticket,
    },
  ];

  return (
    <EventsWorkspace organization={session.organization}>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#78838A]">
            Workspace / Overview
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#172B3A]">
            Welcome back, {session.organization.name}
          </h1>
          <p className="mt-2 text-sm text-[#78838A]">
            A live overview of your events and attendees.
          </p>
        </div>
        <Link
          href="/events/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#E47B59] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d96d4c]"
        >
          <Plus size={17} /> Create event
        </Link>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-red-200 bg-white px-5 py-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article
              key={stat.label}
              className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#78838A]">
                  {stat.label}
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E47B59]/15 text-[#a9482c]">
                  <Icon size={19} />
                </span>
              </div>
              <p className="mt-5 text-3xl font-bold text-[#172B3A]">
                {loading ? "—" : (stat.value ?? 0).toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[#78838A]">
                {loading ? "Loading live data" : error ? "Data unavailable" : "Live data"}
              </p>
            </article>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#172B3A]">Recent events</h2>
              <p className="mt-1 text-sm text-[#78838A]">
                Your latest event activity.
              </p>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#a9482c] hover:text-[#172B3A]"
            >
              All events <ArrowUpRight size={15} />
            </Link>
          </div>
          {loading ? (
            <p className="py-12 text-center text-sm text-[#78838A]">
              Loading events...
            </p>
          ) : !summary?.recentEvents.length ? (
            <EmptyMessage
              title="No events yet"
              href="/events/new"
              action="Create your first event"
            />
          ) : (
            <div className="mt-4 divide-y divide-[#172B3A]/10">
              {summary.recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/events/${event.id}`}
                      className="truncate font-semibold text-[#172B3A] hover:text-[#a9482c]"
                    >
                      {event.title}
                    </Link>
                    <p className="mt-1 text-xs text-[#78838A]">
                      {formatEventDate(event.startAt, event.timezone)}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F5F0E8] px-3 py-1 text-xs font-bold capitalize text-[#56636a]">
                    {event.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#172B3A]">
              Recent registrations
            </h2>
            <p className="mt-1 text-sm text-[#78838A]">
              The latest attendees across your events.
            </p>
          </div>
          {loading ? (
            <p className="py-12 text-center text-sm text-[#78838A]">
              Loading registrations...
            </p>
          ) : !summary?.recentRegistrations.length ? (
            <EmptyMessage
              title="No registrations yet"
              href="/events"
              action="Manage your events"
            />
          ) : (
            <div className="mt-4 divide-y divide-[#172B3A]/10">
              {summary.recentRegistrations.map((registration) => (
                <div
                  key={registration.id}
                  className="flex items-start gap-3 py-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#172B3A] text-xs font-bold text-white">
                    {registration.attendeeName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#172B3A]">
                      {registration.attendeeName}
                    </p>
                    <p className="truncate text-xs text-[#78838A]">
                      {registration.event?.title ?? registration.attendeeEmail}
                      {registration.ticketCategory?.name
                        ? ` · ${registration.ticketCategory.name}`
                        : ""}
                    </p>
                  </div>
                  {registration.event?.id && (
                    <Link
                      href={`/events/${registration.event.id}/attendees`}
                      className="text-xs font-bold text-[#a9482c] hover:text-[#172B3A]"
                    >
                      View
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </EventsWorkspace>
  );
}

function EmptyMessage({
  title,
  href,
  action,
}: {
  title: string;
  href: string;
  action: string;
}) {
  return (
    <div className="py-12 text-center">
      <p className="text-sm font-semibold text-[#172B3A]">{title}</p>
      <Link
        href={href}
        className="mt-3 inline-flex text-sm font-bold text-[#a9482c] hover:text-[#172B3A]"
      >
        {action}
      </Link>
    </div>
  );
}
