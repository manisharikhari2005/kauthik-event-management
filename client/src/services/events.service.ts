import { apiRequest } from "@/lib/api-client";
import type { EventPayload, EventRecord } from "@/types";

export function listEvents(token: string): Promise<EventRecord[]> {
  return apiRequest<EventRecord[]>("/events", { token });
}

export function getEvent(
  token: string,
  id: string,
): Promise<EventRecord> {
  return apiRequest<EventRecord>(`/events/${encodeURIComponent(id)}`, {
    token,
  });
}

export function createEvent(
  token: string,
  event: EventPayload,
): Promise<EventRecord> {
  return apiRequest<EventRecord>("/events", {
    method: "POST",
    token,
    body: event,
  });
}

export function updateEvent(
  token: string,
  id: string,
  event: EventPayload,
): Promise<EventRecord> {
  return apiRequest<EventRecord>(`/events/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: event,
  });
}

export function deleteEvent(token: string, id: string): Promise<{ id: string }> {
  return apiRequest<{ id: string }>(
    `/events/${encodeURIComponent(id)}`,
    { method: "DELETE", token },
  );
}
