/** Response envelope returned by every Kauthik API endpoint. */
export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; message: string; errors?: Record<string, string[]> };

/** Field-level errors from a Zod validation failure on the server. */
export type FieldErrors = Record<string, string[]>;

export type EventMode = "online" | "offline";
export type EventStatus = "draft" | "published" | "closed";

export type EventRecord = {
  id: string;
  organizationId: string;
  title: string;
  slug: string;
  description: string | null;
  category: string | null;
  startAt: string;
  endAt: string;
  timezone: string;
  venue: string | null;
  location: string | null;
  eventMode: EventMode;
  organizerName: string | null;
  contactEmail: string | null;
  bannerUrl: string | null;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
};

export type EventPayload = Omit<
  EventRecord,
  "id" | "organizationId" | "createdAt" | "updatedAt"
>;

export type TicketCategory = {
  id: string;
  eventId?: string;
  name: string;
  description: string | null;
  quantity: number;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  soldCount: number;
  remainingCapacity: number;
  registrationOpen?: boolean;
};

export type RegistrationFieldType =
  | "text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "date";

export type RegistrationFormField = {
  id: string;
  label: string;
  type: RegistrationFieldType;
  required: boolean;
  options: string[];
};

export type RegistrationFormConfig = {
  fields: RegistrationFormField[];
};

export type RegistrationAnswer = {
  fieldId: string;
  label: string;
  value: string | number | boolean;
};

export type RegistrationRecord = {
  id: string;
  eventId: string;
  ticketCategoryId: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string | null;
  answers: RegistrationAnswer[];
  createdAt: string;
  ticketCategory?: { id: string; name: string };
  event?: { id: string; title: string };
};

export type LandingSectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

export type LandingPageConfig = {
  heading: string;
  description: string;
  highlights: string[];
  theme: {
    primary: string;
    background: string;
    accent: string;
    text: string;
  };
  sections: {
    id: string;
    type: LandingSectionType;
    title: string;
    content: string;
  }[];
};

export type PublicEvent = {
  event: Omit<EventRecord, "organizationId" | "createdAt" | "updatedAt">;
  ticketCategories: TicketCategory[];
  registrationForm: RegistrationFormConfig;
  landingPage: LandingPageConfig | null;
};

export type DashboardSummary = {
  totalEvents: number;
  publishedEvents: number;
  totalRegistrations: number;
  upcomingEvents: Pick<
    EventRecord,
    "id" | "title" | "slug" | "status" | "startAt" | "category" | "timezone"
  >[];
  recentEvents: Pick<
    EventRecord,
    "id" | "title" | "slug" | "status" | "startAt" | "category" | "timezone"
  >[];
  recentRegistrations: RegistrationRecord[];
};
