"use client";

import Link from "next/link";
import { EventForm } from "@/components/events/event-form";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { createEvent } from "@/services/events.service";

export default function NewEventPage() {
  const { session, checking } = useOrganizationSession();

  if (checking || !session) return <EventPageLoading />;

  return (
    <EventsWorkspace organization={session.organization}>
      <header className="mb-8">
        <p className="text-sm font-medium text-[#78838A]">
          <Link href="/events" className="hover:text-[#172B3A]">
            My events
          </Link>
          <span className="mx-1.5">/</span> New event
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#172B3A] sm:text-4xl">
          Create an event
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#78838A]">
          Add the key details attendees need. You can update any of these
          details later.
        </p>
      </header>
      <EventForm
        submitLabel="Create event"
        onSave={(payload) => createEvent(session.token, payload)}
      />
    </EventsWorkspace>
  );
}
