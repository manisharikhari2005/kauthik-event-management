"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  UsersRound,
} from "lucide-react";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import {
  downloadRegistrationsCsv,
  getOwnedEvent,
  listRegistrations,
  listTicketCategories,
  type RegistrationListResponse,
} from "@/services/platform.service";
import type { EventRecord, TicketCategory } from "@/types";

export default function AttendeesPage() {
  const { id } = useParams<{ id: string }>();
  const { session, checking } = useOrganizationSession();
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [tickets, setTickets] = useState<TicketCategory[]>([]);
  const [result, setResult] = useState<RegistrationListResponse | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const loadMetadata = useCallback(async () => {
    if (!session) return;
    try {
      const [eventRecord, ticketList] = await Promise.all([
        getOwnedEvent(session.token, id),
        listTicketCategories(session.token, id),
      ]);
      setEvent(eventRecord);
      setTickets(ticketList);
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to load event attendee details.",
      );
    }
  }, [id, session]);

  useEffect(() => {
    void loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    setLoading(true);
    const timer = window.setTimeout(() => {
      listRegistrations(session.token, id, {
        search,
        ticketCategoryId: filter || undefined,
        page,
      })
        .then((data) => {
          if (active) {
            setResult(data);
            setError("");
          }
        })
        .catch((reason: unknown) => {
          if (active) {
            setError(
              reason instanceof ApiError
                ? reason.message
                : "Unable to load registrations.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [filter, id, page, search, session]);

  async function exportCsv() {
    if (!session) return;
    setDownloading(true);
    setError("");
    try {
      const blob = await downloadRegistrationsCsv(session.token, id, {
        search,
        ticketCategoryId: filter || undefined,
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${event?.slug ?? "event"}-attendees.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to export attendee data.",
      );
    } finally {
      setDownloading(false);
    }
  }

  if (checking || !session) {
    return <EventPageLoading label="Loading attendee workspace..." />;
  }

  const totalPages = result
    ? Math.max(1, Math.ceil(result.total / result.limit))
    : 1;

  return (
    <EventsWorkspace organization={session.organization}>
      <Link
        href={`/events/${id}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-[#78838A] hover:text-[#172B3A]"
      >
        <ArrowLeft size={16} /> Back to event
      </Link>
      <header className="mb-7 mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#78838A]">Event workspace</p>
          <h1 className="mt-1 text-3xl font-bold text-[#172B3A]">Attendees</h1>
          <p className="mt-2 text-sm text-[#78838A]">{event?.title}</p>
        </div>
        <button
          type="button"
          onClick={() => void exportCsv()}
          disabled={downloading || !result?.total}
          className="inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#243e50] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={16} />
          {downloading ? "Preparing CSV..." : "Export CSV"}
        </button>
      </header>

      <section className="rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E47B59]/15 text-[#a9482c]">
              <UsersRound size={20} />
            </span>
            <div>
              <h2 className="font-bold text-[#172B3A]">
                {loading ? "Loading registrations" : `${result?.total ?? 0} registrations`}
              </h2>
              <p className="text-xs text-[#78838A]">
                Search and filter actual attendee records.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_240px]">
          <label className="relative block">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#78838A]"
            />
            <input
              type="search"
              maxLength={120}
              value={search}
              onChange={(input) => {
                setSearch(input.target.value);
                setPage(1);
              }}
              placeholder="Search name, email or phone"
              className="w-full rounded-xl border border-[#172B3A]/15 py-3 pl-10 pr-3 text-sm outline-none focus:border-[#E47B59]"
            />
          </label>
          <select
            value={filter}
            onChange={(input) => {
              setFilter(input.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-[#172B3A]/15 bg-white px-3 py-3 text-sm outline-none focus:border-[#E47B59]"
          >
            <option value="">All ticket categories</option>
            {tickets.map((ticket) => (
              <option key={ticket.id} value={ticket.id}>
                {ticket.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}

        {loading ? (
          <p className="py-16 text-center text-sm text-[#78838A]">
            Loading registrations...
          </p>
        ) : !result?.registrations.length ? (
          <div className="py-16 text-center">
            <p className="font-semibold text-[#172B3A]">
              {search || filter ? "No registrations match those filters." : "No attendees yet."}
            </p>
            <p className="mt-1 text-sm text-[#78838A]">
              Registrations will appear here as attendees complete the public form.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {result.registrations.map((registration) => (
              <article
                key={registration.id}
                className="rounded-2xl border border-[#172B3A]/10 p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#172B3A]">
                      {registration.attendeeName}
                    </h3>
                    <p className="mt-1 break-all text-sm text-[#56636a]">
                      {registration.attendeeEmail}
                      {registration.attendeePhone
                        ? ` · ${registration.attendeePhone}`
                        : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F5F0E8] px-3 py-1 text-xs font-bold text-[#56636a]">
                    {registration.ticketCategory?.name ?? "Ticket"}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#172B3A]/10 pt-3">
                  <span className="font-mono text-xs text-[#78838A]">
                    {registration.id}
                  </span>
                  <time
                    dateTime={registration.createdAt}
                    className="text-xs text-[#78838A]"
                  >
                    {new Date(registration.createdAt).toLocaleString()}
                  </time>
                </div>
                {registration.answers.length > 0 && (
                  <details className="mt-3 border-t border-[#172B3A]/10 pt-3">
                    <summary className="cursor-pointer text-xs font-bold text-[#a9482c]">
                      View form answers
                    </summary>
                    <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                      {registration.answers.map((answer) => (
                        <div key={answer.fieldId}>
                          <dt className="text-xs font-semibold text-[#78838A]">
                            {answer.label}
                          </dt>
                          <dd className="mt-1 break-words text-sm text-[#172B3A]">
                            {String(answer.value)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
              </article>
            ))}
          </div>
        )}

        {result && result.total > result.limit && (
          <div className="mt-5 flex items-center justify-between border-t border-[#172B3A]/10 pt-4">
            <p className="text-xs text-[#78838A]">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-[#172B3A]/15 p-2 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-[#172B3A]/15 p-2 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>
    </EventsWorkspace>
  );
}
