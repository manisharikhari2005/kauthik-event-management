"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { ApiError } from "@/lib/api-client";
import { formatEventDate } from "@/lib/event-datetime";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { deleteEvent, listEvents } from "@/services/events.service";
import type { EventRecord, EventStatus } from "@/types";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { EventPhoto } from "@/components/events/event-photo";

const statusStyles: Record<EventStatus, string> = {
  draft: "bg-[#78838A]/10 text-[#56636a]",
  published: "bg-emerald-100 text-emerald-800",
  closed: "bg-[#E47B59]/15 text-[#a9482c]",
};

function formatSchedule(event: EventRecord): string {
  try {
    return `${formatEventDate(event.startAt, event.timezone)} – ${formatEventDate(
      event.endAt,
      event.timezone,
    )}`;
  } catch {
    return "Invalid event timezone";
  }
}

export default function EventsPage() {
  const { session, checking } = useOrganizationSession();
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | EventStatus>("all");

  useEffect(() => {
    if (!session) return;
    let active = true;

    setLoading(true);
    listEvents(session.token)
      .then((result) => {
        if (active) {
          setEvents(result);
          setLoadError("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof ApiError
              ? error.message
              : "We could not load your events. Please try again.",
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

  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return events.filter((event) => {
      const matchesStatus =
        statusFilter === "all" || event.status === statusFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [event.title, event.slug, event.category ?? ""].some((value) =>
          value.toLowerCase().includes(normalizedQuery),
        );
      return matchesStatus && matchesQuery;
    });
  }, [events, query, statusFilter]);

  async function handleDelete(event: EventRecord) {
    if (!session || !window.confirm(`Delete “${event.title}”? This cannot be undone.`)) {
      return;
    }

    setDeletingId(event.id);
    setActionError("");
    setNotice("");
    try {
      await deleteEvent(session.token, event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
      setNotice(`“${event.title}” was deleted.`);
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.message
          : "The event could not be deleted. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (checking || !session) return <EventPageLoading />;

  return (
    <EventsWorkspace organization={session.organization}>
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#78838A]">
            Workspace <span className="mx-1.5">/</span> Events
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl">
            My events
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#78838A]">
            Create and manage your events, schedules, and attendee-facing
            details from one place.
          </p>
        </div>
        <Link
          href="/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E47B59] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#d96d4c]"
        >
          <Plus size={17} aria-hidden="true" />
          Create event
        </Link>
      </header>

      <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
        <label className="sr-only" htmlFor="event-search">
          Search events
        </label>
        <input
          id="event-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by event name, slug, or category"
          className="w-full rounded-xl border border-[#172B3A]/15 bg-white px-4 py-3 text-sm text-[#172B3A] outline-none placeholder:text-[#78838A]/70 focus:border-[#E47B59] focus:ring-4 focus:ring-[#E47B59]/10"
        />
        <label className="sr-only" htmlFor="status-filter">
          Filter by status
        </label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as "all" | EventStatus)
          }
          className="rounded-xl border border-[#172B3A]/15 bg-white px-4 py-3 text-sm text-[#172B3A] outline-none focus:border-[#E47B59] focus:ring-4 focus:ring-[#E47B59]/10"
        >
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {notice && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          {notice}
        </div>
      )}
      {actionError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#172B3A]/10 bg-white px-6 py-16 text-center text-sm text-[#78838A]">
          Loading your events...
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center"
        >
          <p className="font-semibold text-red-800">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg border border-[#172B3A]/15 px-4 py-2 text-sm font-semibold text-[#172B3A] hover:bg-[#F5F0E8]"
          >
            Try again
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#172B3A]/20 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F5F0E8] text-[#E47B59]">
            <CalendarDays size={26} strokeWidth={1.7} />
          </div>
          <h2 className="mt-5 text-lg font-bold text-[#172B3A]">
            Your event workspace is ready
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#78838A]">
            Create your first event to start organizing its schedule, location,
            and attendee-facing information.
          </p>
          <Link
            href="/events/new"
            className="mt-6 inline-flex rounded-xl bg-[#E47B59] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d96d4c]"
          >
            Create your first event
          </Link>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-[#172B3A]/10 bg-white px-6 py-14 text-center">
          <h2 className="font-bold text-[#172B3A]">No matching events</h2>
          <p className="mt-2 text-sm text-[#78838A]">
            Try another search term or status filter.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredEvents.map((event) => (
            <article
              key={event.id}
              className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm transition hover:border-[#172B3A]/20 sm:p-6"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 gap-4">
                  <EventPhoto
                    src={event.bannerUrl}
                    category={event.category}
                    alt={`${event.title} event`}
                    className="h-20 w-24 shrink-0 rounded-xl sm:h-24 sm:w-32"
                    variant="card"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-lg font-bold text-[#172B3A]">
                        {event.title}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${statusStyles[event.status]}`}
                      >
                        {event.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm text-[#78838A]">
                      {event.category || "Uncategorized"} <span className="mx-1">·</span> /{event.slug}
                    </p>
                    <p className="mt-3 text-sm font-medium text-[#172B3A]">
                      {formatSchedule(event)}
                    </p>
                    <p className="mt-1 text-sm text-[#78838A]">
                      {event.eventMode === "online" ? "Online" : "In person"}
                      {event.venue ? ` · ${event.venue}` : ""}
                      {event.location ? ` · ${event.location}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-[#172B3A]/10 pt-4 lg:shrink-0 lg:border-0 lg:pt-0">
                  <Link
                    href={`/events/${event.id}`}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-[#172B3A] transition hover:bg-[#F5F0E8]"
                  >
                    View
                  </Link>
                  <Link
                    href={`/events/${event.id}/edit`}
                    className="rounded-lg border border-[#172B3A]/15 px-3 py-2 text-sm font-semibold text-[#172B3A] transition hover:border-[#E47B59] hover:text-[#b95637]"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={deletingId === event.id}
                    onClick={() => void handleDelete(event)}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === event.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </EventsWorkspace>
  );
}
