"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Ticket } from "lucide-react";
import { EventPageLoading } from "@/components/events/events-workspace";
import { ApiError } from "@/lib/api-client";
import {
  createPublicRegistration,
  getPublicEvent,
  type RegistrationReceipt,
} from "@/services/platform.service";
import type {
  PublicEvent,
  RegistrationFieldType,
} from "@/types";

export default function PublicRegistrationPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [data, setData] = useState<PublicEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [attendeeName, setAttendeeName] = useState("");
  const [attendeeEmail, setAttendeeEmail] = useState("");
  const [attendeePhone, setAttendeePhone] = useState("");
  const [answers, setAnswers] = useState<
    Record<string, string | number | boolean>
  >({});

  useEffect(() => {
    let active = true;
    getPublicEvent(slug)
      .then((result) => {
        if (!active) return;
        setData(result);
        const firstOpen = result.ticketCategories.find(
          (category) => category.registrationOpen,
        );
        setTicketId(firstOpen?.id ?? "");
        setAnswers(
          Object.fromEntries(
            result.registrationForm.fields.map((field) => [
              field.id,
              field.type === "checkbox" ? false : "",
            ]),
          ),
        );
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof ApiError
              ? reason.message
              : "This event registration form could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const openTickets = useMemo(
    () => data?.ticketCategories.filter((ticket) => ticket.registrationOpen) ?? [],
    [data],
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !ticketId) {
      setError("Choose an available ticket category to continue.");
      return;
    }

    for (const field of data.registrationForm.fields) {
      const value = answers[field.id];
      if (
        field.required &&
        (value === undefined ||
          value === null ||
          value === "" ||
          (field.type === "checkbox" && value !== true))
      ) {
        setError(`${field.label} is required.`);
        return;
      }
      if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) {
        setError(`${field.label} must be a valid email address.`);
        return;
      }
      if (field.type === "number" && value !== "" && !Number.isFinite(Number(value))) {
        setError(`${field.label} must be a valid number.`);
        return;
      }
      if (
        typeof value === "string" &&
        ((field.type === "phone" && value.length > 40) ||
          (field.type === "email" && value.length > 320) ||
          (field.type !== "phone" && field.type !== "email" && value.length > 5000))
      ) {
        setError(`${field.label} is too long.`);
        return;
      }
    }

    setError("");
    setSubmitting(true);
    try {
      const normalizedAnswers: Record<string, string | number | boolean> = {};
      for (const field of data.registrationForm.fields) {
        const value = answers[field.id];
        if (value === undefined || value === null || value === "") continue;
        normalizedAnswers[field.id] =
          field.type === "number" ? Number(value) : value;
      }
      const receipt = await createPublicRegistration(slug, {
        ticketCategoryId: ticketId,
        attendeeName,
        attendeeEmail,
        attendeePhone: attendeePhone.trim() || undefined,
        answers: normalizedAnswers,
      });
      const ticket = data.ticketCategories.find((item) => item.id === ticketId);
      const confirmation: RegistrationReceipt = {
        ...receipt,
        eventTitle: data.event.title,
        ticketCategory: {
          id: receipt.ticketCategory.id,
          name: ticket?.name ?? receipt.ticketCategory.name,
        },
      };
      sessionStorage.setItem(
        `kauthik-registration-${slug}`,
        JSON.stringify(confirmation),
      );
      router.push(`/e/${encodeURIComponent(slug)}/confirmation`);
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Registration could not be completed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <EventPageLoading label="Loading registration form..." />;
  if (error && !data) {
    return <RegistrationError message={error} />;
  }
  if (!data) return <RegistrationError message="Event not found." />;

  return (
    <main className="min-h-screen bg-[#F5F0E8] px-4 py-8 text-[#172B3A] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/e/${encodeURIComponent(slug)}`}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#56636a] hover:text-[#172B3A]"
        >
          <ArrowLeft size={16} /> Back to event
        </Link>
        <header className="mt-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a9482c]">
            Event registration
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {data.event.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#78838A]">
            Complete the details below to reserve your place.
          </p>
        </header>

        <form
          onSubmit={submit}
          className="mt-7 space-y-6 rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-8"
        >
          <section>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Ticket size={19} className="text-[#E47B59]" /> Ticket category
            </h2>
            {openTickets.length ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {openTickets.map((ticket) => (
                  <label
                    key={ticket.id}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      ticketId === ticket.id
                        ? "border-[#E47B59] bg-[#E47B59]/5 ring-1 ring-[#E47B59]"
                        : "border-[#172B3A]/15 hover:border-[#172B3A]/35"
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="ticketCategory"
                        required
                        value={ticket.id}
                        checked={ticketId === ticket.id}
                        onChange={() => setTicketId(ticket.id)}
                        className="mt-1 accent-[#E47B59]"
                      />
                      <span>
                        <span className="block font-bold">{ticket.name}</span>
                        <span className="mt-1 block text-xs text-[#78838A]">
                          {ticket.remainingCapacity} seats available
                        </span>
                        {ticket.description && (
                          <span className="mt-2 block text-sm text-[#56636a]">
                            {ticket.description}
                          </span>
                        )}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-[#F5F0E8] p-4 text-sm text-[#56636a]">
                Registration is closed or all ticket categories are sold out.
              </p>
            )}
          </section>

          <div className="grid gap-5 border-t border-[#172B3A]/10 pt-6 sm:grid-cols-2">
            <Field label="Full name" required>
              <input
                required
                minLength={2}
                maxLength={160}
                autoComplete="name"
                value={attendeeName}
                onChange={(event) => setAttendeeName(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Email address" required>
              <input
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                value={attendeeEmail}
                onChange={(event) => setAttendeeEmail(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Phone number">
              <input
                type="tel"
                maxLength={40}
                autoComplete="tel"
                value={attendeePhone}
                onChange={(event) => setAttendeePhone(event.target.value)}
                className={inputClass}
              />
            </Field>
          </div>

          {data.registrationForm.fields.length > 0 && (
            <section className="border-t border-[#172B3A]/10 pt-6">
              <h2 className="text-lg font-bold">Additional information</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {data.registrationForm.fields.map((field) => (
                  <DynamicField
                    key={field.id}
                    fieldId={field.id}
                    type={field.type}
                    label={field.label}
                    required={field.required}
                    options={field.options}
                    value={answers[field.id] ?? ""}
                    onChange={(value) =>
                      setAnswers((current) => ({
                        ...current,
                        [field.id]: value,
                      }))
                    }
                  />
                ))}
              </div>
            </section>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting || openTickets.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E47B59] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#d96d4c] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Submitting registration..." : "Complete registration"}
            {!submitting && <ArrowRight size={17} />}
          </button>
          <p className="text-center text-xs text-[#78838A]">
            Your registration details are shared with the event organizer.
          </p>
        </form>
      </div>
    </main>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl border border-[#172B3A]/15 bg-white px-3.5 py-3 text-sm text-[#172B3A] outline-none transition focus:border-[#E47B59] focus:ring-2 focus:ring-[#E47B59]/15";

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-semibold text-[#172B3A]">
      {label}
      {required && <span className="ml-1 text-[#E47B59]">*</span>}
      {children}
    </label>
  );
}

function DynamicField({
  fieldId,
  type,
  label,
  required,
  options,
  value,
  onChange,
}: {
  fieldId: string;
  type: RegistrationFieldType;
  label: string;
  required: boolean;
  options: string[];
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}) {
  if (type === "checkbox") {
    return (
      <label className="flex items-center gap-3 rounded-xl border border-[#172B3A]/10 p-4 text-sm font-semibold">
        <input
          type="checkbox"
          checked={value === true}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 accent-[#E47B59]"
        />
        {label}
        {required && <span className="text-[#E47B59]">*</span>}
      </label>
    );
  }

  return (
    <Field label={label} required={required}>
      {type === "long_text" ? (
        <textarea
          required={required}
          maxLength={5000}
          rows={4}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      ) : type === "dropdown" ? (
        <select
          required={required}
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        >
          <option value="">Select an option</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : type === "radio" ? (
        <span className="mt-3 grid gap-2">
          {options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name={fieldId}
                required={required && !value}
                checked={value === option}
                onChange={() => onChange(option)}
                className="accent-[#E47B59]"
              />
              {option}
            </label>
          ))}
        </span>
      ) : (
        <input
          required={required}
          type={type === "phone" ? "tel" : type}
          maxLength={
            type === "phone"
              ? 40
              : type === "email"
                ? 320
                : type === "number"
                  ? undefined
                  : 5000
          }
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
      )}
    </Field>
  );
}

function RegistrationError({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F0E8] px-5">
      <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-[#172B3A]">
          Registration unavailable
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#78838A]">{message}</p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white"
        >
          Go to Kauthik
        </Link>
      </div>
    </main>
  );
}
