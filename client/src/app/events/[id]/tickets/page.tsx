"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import {
  createTicketCategory,
  deleteTicketCategory,
  getOwnedEvent,
  listTicketCategories,
  updateTicketCategory,
  type TicketCategoryPayload,
} from "@/services/platform.service";
import type { EventRecord, TicketCategory } from "@/types";

type TicketForm = {
  name: string;
  description: string;
  quantity: string;
  saleStartsAt: string;
  saleEndsAt: string;
};

const emptyForm: TicketForm = {
  name: "",
  description: "",
  quantity: "100",
  saleStartsAt: "",
  saleEndsAt: "",
};

export default function TicketCategoriesPage() {
  const { id } = useParams<{ id: string }>();
  const { session, checking } = useOrganizationSession();
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [categories, setCategories] = useState<TicketCategory[]>([]);
  const [form, setForm] = useState<TicketForm>(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    if (!session) return;
    setError("");
    try {
      const [eventRecord, ticketList] = await Promise.all([
        getOwnedEvent(session.token, id),
        listTicketCategories(session.token, id),
      ]);
      setEvent(eventRecord);
      setCategories(ticketList);
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to load ticket categories.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, session]);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(category: TicketCategory) {
    setEditingId(category.id);
    setSuccess("");
    setForm({
      name: category.name,
      description: category.description ?? "",
      quantity: String(category.quantity),
      saleStartsAt: toLocalDateTime(category.saleStartsAt),
      saleEndsAt: toLocalDateTime(category.saleEndsAt),
    });
  }

  function clearForm() {
    setEditingId("");
    setForm(emptyForm);
  }

  async function submit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault();
    if (!session) return;
    const starts = form.saleStartsAt ? new Date(form.saleStartsAt) : null;
    const ends = form.saleEndsAt ? new Date(form.saleEndsAt) : null;
    if (starts && ends && ends <= starts) {
      setError("The sale end must be after the sale start.");
      return;
    }
    const payload: TicketCategoryPayload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      quantity: Number(form.quantity),
      saleStartsAt: starts?.toISOString() ?? null,
      saleEndsAt: ends?.toISOString() ?? null,
    };

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await updateTicketCategory(session.token, id, editingId, payload);
      } else {
        await createTicketCategory(session.token, id, payload);
      }
      clearForm();
      setSuccess(editingId ? "Ticket category updated." : "Ticket category created.");
      await load();
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Could not save this ticket category.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: TicketCategory) {
    if (!session || !window.confirm(`Delete "${category.name}"?`)) return;
    setError("");
    setSuccess("");
    try {
      await deleteTicketCategory(session.token, id, category.id);
      setCategories((current) =>
        current.filter((item) => item.id !== category.id),
      );
      if (editingId === category.id) clearForm();
      setSuccess("Ticket category deleted.");
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Could not delete this ticket category.",
      );
    }
  }

  if (checking || !session || loading) {
    return <EventPageLoading label="Loading ticket categories..." />;
  }

  return (
    <EventsWorkspace organization={session.organization}>
      <Link
        href={`/events/${id}`}
        className="inline-flex items-center gap-2 text-sm font-bold text-[#78838A] hover:text-[#172B3A]"
      >
        <ArrowLeft size={16} /> Back to event
      </Link>
      <header className="mb-7 mt-4">
        <p className="text-sm font-medium text-[#78838A]">Event workspace</p>
        <h1 className="mt-1 text-3xl font-bold text-[#172B3A]">
          Ticket categories
        </h1>
        <p className="mt-2 text-sm text-[#78838A]">
          {event?.title} · free tickets and capacity management
        </p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#172B3A]">
                Available categories
              </h2>
              <p className="mt-1 text-sm text-[#78838A]">
                Capacity is protected against overbooking.
              </p>
            </div>
            <span className="rounded-full bg-[#F5F0E8] px-3 py-1 text-xs font-bold text-[#56636a]">
              {categories.length}
            </span>
          </div>

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              {success}
            </p>
          )}

          {categories.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#172B3A]/20 px-5 py-12 text-center">
              <TicketIcon />
              <p className="mt-3 font-semibold text-[#172B3A]">
                No ticket categories yet
              </p>
              <p className="mt-1 text-sm text-[#78838A]">
                Create a General, Student, or VIP category to start.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {categories.map((category) => (
                <article
                  key={category.id}
                  className="rounded-2xl border border-[#172B3A]/10 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-[#172B3A]">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="mt-1 text-sm text-[#78838A]">
                          {category.description}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        aria-label={`Edit ${category.name}`}
                        className="rounded-lg border border-[#172B3A]/10 p-2 text-[#56636a] hover:bg-[#F5F0E8]"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void remove(category)}
                        aria-label={`Delete ${category.name}`}
                        className="rounded-lg border border-red-100 p-2 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-[#56636a]">
                    <span>
                      {category.remainingCapacity} of {category.quantity} seats left
                    </span>
                    <span>{category.soldCount} registered</span>
                    {category.saleEndsAt && (
                      <span>
                        Sale ends {new Date(category.saleEndsAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <form
          onSubmit={submit}
          className="h-fit rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E47B59]/15 text-[#a9482c]">
              {editingId ? <Pencil size={18} /> : <Plus size={19} />}
            </span>
            <div>
              <h2 className="font-bold text-[#172B3A]">
                {editingId ? "Edit category" : "Create category"}
              </h2>
              <p className="text-xs text-[#78838A]">
                {editingId ? "Update ticket details" : "Set a name and capacity"}
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            <FormInput
              label="Category name"
              required
              value={form.name}
              onChange={(name) => setForm((value) => ({ ...value, name }))}
            />
            <label className="block text-sm font-semibold text-[#172B3A]">
              Description
              <textarea
                rows={3}
                maxLength={2000}
                value={form.description}
                onChange={(event) =>
                  setForm((value) => ({
                    ...value,
                    description: event.target.value,
                  }))
                }
                className={inputClass}
              />
            </label>
            <FormInput
              label="Capacity"
              required
              type="number"
              min="1"
              max="1000000"
              value={form.quantity}
              onChange={(quantity) =>
                setForm((value) => ({ ...value, quantity }))
              }
            />
            <FormInput
              label="Sales start"
              type="datetime-local"
              value={form.saleStartsAt}
              onChange={(saleStartsAt) =>
                setForm((value) => ({ ...value, saleStartsAt }))
              }
            />
            <FormInput
              label="Sales end"
              type="datetime-local"
              value={form.saleEndsAt}
              onChange={(saleEndsAt) =>
                setForm((value) => ({ ...value, saleEndsAt }))
              }
            />
          </div>
          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-[#172B3A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#243e50] disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Save changes" : "Create category"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={clearForm}
                className="rounded-xl border border-[#172B3A]/15 px-4 py-3 text-sm font-bold text-[#172B3A]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </EventsWorkspace>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl border border-[#172B3A]/15 px-3.5 py-3 text-sm outline-none focus:border-[#E47B59] focus:ring-2 focus:ring-[#E47B59]/15";

function FormInput({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: string;
  max?: string;
}) {
  return (
    <label className="block text-sm font-semibold text-[#172B3A]">
      {label}
      <input
        type={type}
        required={required}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
    </label>
  );
}

function toLocalDateTime(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function TicketIcon() {
  return (
    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F0E8] text-[#E47B59]">
      <Ticket size={22} />
    </span>
  );
}
