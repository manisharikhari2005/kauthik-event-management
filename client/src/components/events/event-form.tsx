"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ApiError } from "@/lib/api-client";
import {
  dateTimeInputToIso,
  formatDateTimeForInput,
  InvalidIanaTimezoneError,
  normalizeIanaTimezone,
} from "@/lib/event-datetime";
import type {
  EventMode,
  EventPayload,
  EventRecord,
  EventStatus,
  FieldErrors,
} from "@/types";

type EventFormValues = {
  title: string;
  slug: string;
  description: string;
  category: string;
  startAt: string;
  endAt: string;
  timezone: string;
  venue: string;
  location: string;
  eventMode: EventMode;
  organizerName: string;
  contactEmail: string;
  bannerUrl: string;
  status: EventStatus;
};

type EventFormProps = {
  initialEvent?: EventRecord;
  submitLabel: string;
  onSave: (event: EventPayload) => Promise<EventRecord>;
};

function createInitialValues(event?: EventRecord): EventFormValues {
  const timezone =
    event?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";

  return {
    title: event?.title ?? "",
    slug: event?.slug ?? "",
    description: event?.description ?? "",
    category: event?.category ?? "",
    startAt: event
      ? formatDateTimeForInput(event.startAt, timezone)
      : "",
    endAt: event ? formatDateTimeForInput(event.endAt, timezone) : "",
    timezone,
    venue: event?.venue ?? "",
    location: event?.location ?? "",
    eventMode: event?.eventMode ?? "offline",
    organizerName: event?.organizerName ?? "",
    contactEmail: event?.contactEmail ?? "",
    bannerUrl: event?.bannerUrl ?? "",
    status: event?.status ?? "draft",
  };
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function optionalValue(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function FormField({
  label,
  name,
  error,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-[#172B3A]"
      >
        {label}
      </label>
      <input
        {...props}
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#78838A]/65 focus:border-[#E47B59] focus:ring-4 focus:ring-[#E47B59]/10 ${
          error ? "border-red-400" : "border-[#172B3A]/15"
        }`}
      />
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  error,
  onChange,
  children,
}: {
  label: string;
  name: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-[#172B3A]"
      >
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#172B3A] outline-none focus:border-[#E47B59] focus:ring-4 focus:ring-[#E47B59]/10 ${
          error ? "border-red-400" : "border-[#172B3A]/15"
        }`}
      >
        {children}
      </select>
      {error && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function EventForm({
  initialEvent,
  submitLabel,
  onSave,
}: EventFormProps) {
  const [values, setValues] = useState(() => createInitialValues(initialEvent));
  const [slugEdited, setSlugEdited] = useState(Boolean(initialEvent));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [savedEvent, setSavedEvent] = useState<EventRecord | null>(null);
  const [saving, setSaving] = useState(false);

  function setValue<Key extends keyof EventFormValues>(
    key: Key,
    value: EventFormValues[Key],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    setFieldErrors({});
    setSavedEvent(null);

    try {
      const timezone = normalizeIanaTimezone(values.timezone);
      const payload: EventPayload = {
        title: values.title.trim(),
        slug: values.slug.trim(),
        description: optionalValue(values.description),
        category: optionalValue(values.category),
        startAt: dateTimeInputToIso(values.startAt, timezone),
        endAt: dateTimeInputToIso(values.endAt, timezone),
        timezone,
        venue: optionalValue(values.venue),
        location: optionalValue(values.location),
        eventMode: values.eventMode,
        organizerName: optionalValue(values.organizerName),
        contactEmail: optionalValue(values.contactEmail),
        bannerUrl: optionalValue(values.bannerUrl),
        status: values.status,
      };

      setSavedEvent(await onSave(payload));
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
        setFieldErrors(error.errors ?? {});
      } else if (error instanceof InvalidIanaTimezoneError) {
        setFormError("Check the timezone field.");
        setFieldErrors({ timezone: [error.message] });
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : "Unable to save the event. Please try again.",
        );
      }
    } finally {
      setSaving(false);
    }
  }

  const inputError = (name: string) => fieldErrors[name]?.[0];
  const formInputClass =
    "w-full rounded-xl border border-[#172B3A]/15 bg-white px-4 py-3 text-sm text-[#172B3A] outline-none transition placeholder:text-[#78838A]/65 focus:border-[#E47B59] focus:ring-4 focus:ring-[#E47B59]/10";

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      {savedEvent && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-900"
        >
          <span>
            {initialEvent ? "Event changes saved." : "Event created successfully."}
          </span>
          <Link
            href={`/events/${savedEvent.id}`}
            className="font-bold underline decoration-emerald-400 underline-offset-4"
          >
            View event
          </Link>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800"
        >
          <p className="font-semibold">{formError}</p>
          {Object.keys(fieldErrors).length > 0 && (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {Object.entries(fieldErrors).map(([field, messages]) => (
                <li key={field}>
                  {field}: {messages.join(", ")}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E47B59]">
            Event details
          </p>
          <h2 className="mt-2 text-lg font-bold text-[#172B3A]">
            Tell people what you are hosting
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Event title"
            name="title"
            value={values.title}
            onChange={(event) => {
              const title = event.target.value;
              setValue("title", title);
              if (!slugEdited) setValue("slug", slugify(title));
            }}
            placeholder="e.g. Community Design Summit"
            required
            maxLength={200}
            error={inputError("title")}
          />
          <FormField
            label="URL slug"
            name="slug"
            value={values.slug}
            onChange={(event) => {
              setSlugEdited(true);
              setValue("slug", slugify(event.target.value));
            }}
            placeholder="community-design-summit"
            required
            maxLength={220}
            error={inputError("slug")}
          />
          <FormField
            label="Category"
            name="category"
            value={values.category}
            onChange={(event) => setValue("category", event.target.value)}
            placeholder="Conference, workshop, meetup..."
            maxLength={120}
            error={inputError("category")}
          />
          <FormField
            label="Banner image URL"
            name="bannerUrl"
            type="url"
            value={values.bannerUrl}
            onChange={(event) => setValue("bannerUrl", event.target.value)}
            placeholder="https://example.com/event-banner.jpg"
            error={inputError("bannerUrl")}
          />
          <div className="md:col-span-2">
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-[#172B3A]"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={values.description}
              onChange={(event) => setValue("description", event.target.value)}
              rows={5}
              maxLength={10000}
              placeholder="Share what attendees can expect..."
              aria-invalid={Boolean(inputError("description"))}
              className={`${formInputClass} resize-y`}
            />
            {inputError("description") && (
              <p className="mt-1.5 text-xs text-red-700">
                {inputError("description")}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E47B59]">
            Schedule and location
          </p>
          <h2 className="mt-2 text-lg font-bold text-[#172B3A]">
            Set the time and how people can attend
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Start date and time"
            name="startAt"
            type="datetime-local"
            value={values.startAt}
            onChange={(event) => setValue("startAt", event.target.value)}
            required
            error={inputError("startAt")}
          />
          <FormField
            label="End date and time"
            name="endAt"
            type="datetime-local"
            value={values.endAt}
            onChange={(event) => setValue("endAt", event.target.value)}
            required
            error={inputError("endAt")}
          />
          <FormField
            label="Timezone (IANA)"
            name="timezone"
            value={values.timezone}
            onChange={(event) => setValue("timezone", event.target.value)}
            placeholder="America/New_York"
            required
            maxLength={100}
            error={inputError("timezone")}
          />
          <SelectField
            label="Event format"
            name="eventMode"
            value={values.eventMode}
            error={inputError("eventMode")}
            onChange={(value) => setValue("eventMode", value as EventMode)}
          >
            <option value="offline">In person</option>
            <option value="online">Online</option>
          </SelectField>
          <FormField
            label="Venue"
            name="venue"
            value={values.venue}
            onChange={(event) => setValue("venue", event.target.value)}
            placeholder="Venue or online platform"
            maxLength={255}
            error={inputError("venue")}
          />
          <FormField
            label="Location"
            name="location"
            value={values.location}
            onChange={(event) => setValue("location", event.target.value)}
            placeholder="City, region, or meeting link"
            maxLength={255}
            error={inputError("location")}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E47B59]">
            Organizer
          </p>
          <h2 className="mt-2 text-lg font-bold text-[#172B3A]">
            Add a contact for attendees
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <FormField
            label="Organizer name"
            name="organizerName"
            value={values.organizerName}
            onChange={(event) => setValue("organizerName", event.target.value)}
            placeholder="Your team or organization"
            maxLength={160}
            error={inputError("organizerName")}
          />
          <FormField
            label="Contact email"
            name="contactEmail"
            type="email"
            value={values.contactEmail}
            onChange={(event) => setValue("contactEmail", event.target.value)}
            placeholder="events@example.com"
            maxLength={255}
            error={inputError("contactEmail")}
          />
          <SelectField
            label="Status"
            name="status"
            value={values.status}
            error={inputError("status")}
            onChange={(value) => setValue("status", value as EventStatus)}
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
          </SelectField>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          href="/events"
          className="inline-flex items-center justify-center rounded-xl border border-[#172B3A]/15 px-5 py-3 text-sm font-semibold text-[#172B3A] transition hover:bg-white"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center rounded-xl bg-[#E47B59] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#d96d4c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving event..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
