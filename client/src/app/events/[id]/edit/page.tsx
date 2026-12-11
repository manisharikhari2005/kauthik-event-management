"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EventForm } from "@/components/events/event-form";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import { getEvent, updateEvent } from "@/services/events.service";
import type { EventRecord } from "@/types";

export default function EditEventPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { session, checking } = useOrganizationSession();
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    let active = true;

    setLoading(true);
    getEvent(session.token, eventId)
      .then((result) => {
        if (active) {
          setEvent(result);
          setError("");
        }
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
      <header className="mb-8">
        <p className="text-sm font-medium text-[#78838A]">
          <Link href="/events" className="hover:text-[#172B3A]">
            My events
          </Link>
          <span className="mx-1.5">/</span>
          {event ? (
            <Link href={`/events/${event.id}`} className="hover:text-[#172B3A]">
              {event.title}
            </Link>
          ) : (
            "Event"
          )}
          <span className="mx-1.5">/</span> Edit
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl">
          Edit event
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#78838A]">
          Update the event information and save your changes.
        </p>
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
        <EventForm
          key={event.id}
          initialEvent={event}
          submitLabel="Save changes"
          onSave={(payload) => updateEvent(session.token, event.id, payload)}
        />
      )}
    </EventsWorkspace>
  );
}
