import { apiDownload, apiRequest } from "@/lib/api-client";
import type {
  DashboardSummary,
  EventRecord,
  LandingPageConfig,
  PublicEvent,
  RegistrationFormConfig,
  RegistrationRecord,
  TicketCategory,
} from "@/types";

const eventPath = (eventId: string) =>
  `/events/${encodeURIComponent(eventId)}`;

export function getDashboardSummary(token: string): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>("/dashboard/summary", { token });
}

export function listTicketCategories(
  token: string,
  eventId: string,
): Promise<TicketCategory[]> {
  return apiRequest<TicketCategory[]>(`${eventPath(eventId)}/tickets`, {
    token,
  });
}

export type TicketCategoryPayload = {
  name: string;
  description: string | null;
  quantity: number;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
};

export function createTicketCategory(
  token: string,
  eventId: string,
  payload: TicketCategoryPayload,
): Promise<TicketCategory> {
  return apiRequest<TicketCategory>(`${eventPath(eventId)}/tickets`, {
    method: "POST",
    token,
    body: payload,
  });
}

export function updateTicketCategory(
  token: string,
  eventId: string,
  ticketId: string,
  payload: TicketCategoryPayload,
): Promise<TicketCategory> {
  return apiRequest<TicketCategory>(
    `${eventPath(eventId)}/tickets/${encodeURIComponent(ticketId)}`,
    { method: "PATCH", token, body: payload },
  );
}

export function deleteTicketCategory(
  token: string,
  eventId: string,
  ticketId: string,
): Promise<{ id: string }> {
  return apiRequest<{ id: string }>(
    `${eventPath(eventId)}/tickets/${encodeURIComponent(ticketId)}`,
    { method: "DELETE", token },
  );
}

export function getRegistrationForm(
  token: string,
  eventId: string,
): Promise<RegistrationFormConfig> {
  return apiRequest<RegistrationFormConfig>(
    `${eventPath(eventId)}/registration-form`,
    { token },
  );
}

export function saveRegistrationForm(
  token: string,
  eventId: string,
  form: RegistrationFormConfig,
): Promise<RegistrationFormConfig> {
  return apiRequest<RegistrationFormConfig>(
    `${eventPath(eventId)}/registration-form`,
    { method: "PUT", token, body: form },
  );
}

export function getLandingPage(
  token: string,
  eventId: string,
): Promise<LandingPageConfig> {
  return apiRequest<LandingPageConfig>(
    `${eventPath(eventId)}/landing-page`,
    { token },
  );
}

export function saveLandingPage(
  token: string,
  eventId: string,
  config: LandingPageConfig,
): Promise<LandingPageConfig> {
  return apiRequest<LandingPageConfig>(`${eventPath(eventId)}/landing-page`, {
    method: "PUT",
    token,
    body: config,
  });
}

export type RegistrationListResponse = {
  registrations: RegistrationRecord[];
  total: number;
  page: number;
  limit: number;
};

export function listRegistrations(
  token: string,
  eventId: string,
  query: { search?: string; ticketCategoryId?: string; page?: number },
): Promise<RegistrationListResponse> {
  const search = new URLSearchParams();
  if (query.search) search.set("search", query.search);
  if (query.ticketCategoryId) {
    search.set("ticketCategoryId", query.ticketCategoryId);
  }
  if (query.page) search.set("page", String(query.page));
  const queryString = search.size ? `?${search.toString()}` : "";
  return apiRequest<RegistrationListResponse>(
    `${eventPath(eventId)}/registrations${queryString}`,
    { token },
  );
}

export async function downloadRegistrationsCsv(
  token: string,
  eventId: string,
  query: { search?: string; ticketCategoryId?: string },
): Promise<Blob> {
  const search = new URLSearchParams();
  if (query.search) search.set("search", query.search);
  if (query.ticketCategoryId) {
    search.set("ticketCategoryId", query.ticketCategoryId);
  }
  const suffix = search.size ? `?${search.toString()}` : "";
  return apiDownload(
    `${eventPath(eventId)}/registrations/export${suffix}`,
    token,
  );
}

export type PublicRegistrationPayload = {
  ticketCategoryId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string;
  answers: Record<string, string | number | boolean>;
};

export type RegistrationReceipt = {
  id: string;
  attendeeName: string;
  attendeeEmail: string;
  createdAt: string;
  ticketCategory: { id: string; name: string };
  eventTitle: string;
};

export function getPublicEvent(slug: string): Promise<PublicEvent> {
  return apiRequest<PublicEvent>(
    `/public/events/${encodeURIComponent(slug)}`,
  );
}

export function createPublicRegistration(
  slug: string,
  payload: PublicRegistrationPayload,
): Promise<Omit<RegistrationReceipt, "eventTitle">> {
  return apiRequest<Omit<RegistrationReceipt, "eventTitle">>(
    `/public/events/${encodeURIComponent(slug)}/registrations`,
    { method: "POST", body: payload },
  );
}

export function getOwnedEvent(
  token: string,
  eventId: string,
): Promise<EventRecord> {
  return apiRequest<EventRecord>(eventPath(eventId), { token });
}
