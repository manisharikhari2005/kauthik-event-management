"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import {
  getOwnedEvent,
  getRegistrationForm,
  saveRegistrationForm,
} from "@/services/platform.service";
import type {
  EventRecord,
  RegistrationFieldType,
  RegistrationFormConfig,
  RegistrationFormField,
} from "@/types";

const fieldTypes: { value: RegistrationFieldType; label: string }[] = [
  { value: "text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Radio options" },
  { value: "checkbox", label: "Checkbox" },
  { value: "date", label: "Date" },
];

export default function RegistrationFormBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const { session, checking } = useOrganizationSession();
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [fields, setFields] = useState<RegistrationFormField[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    if (!session) return;
    try {
      const [eventRecord, form] = await Promise.all([
        getOwnedEvent(session.token, id),
        getRegistrationForm(session.token, id),
      ]);
      setEvent(eventRecord);
      setFields(form.fields);
      setError("");
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to load the registration form.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, session]);

  useEffect(() => {
    void load();
  }, [load]);

  function addField() {
    const newField: RegistrationFormField = {
      id: crypto.randomUUID(),
      label: "",
      type: "text",
      required: false,
      options: [],
    };
    setFields((current) => [...current, newField]);
    setSuccess("");
  }

  function updateField(
    fieldId: string,
    update: Partial<RegistrationFormField>,
  ) {
    setFields((current) =>
      current.map((field) =>
        field.id === fieldId ? { ...field, ...update } : field,
      ),
    );
    setSuccess("");
  }

  function moveField(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= fields.length) return;
    setFields((current) => {
      const reordered = [...current];
      [reordered[index], reordered[target]] = [
        reordered[target],
        reordered[index],
      ];
      return reordered;
    });
  }

  async function submit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault();
    if (!session) return;
    const labels = fields.map((field) => field.label.trim());
    if (labels.some((label) => !label)) {
      setError("Every form field needs a label.");
      return;
    }
    if (
      fields.some(
        (field) =>
          (field.type === "dropdown" || field.type === "radio") &&
          field.options.length < 2,
      )
    ) {
      setError("Dropdown and radio fields need at least two options.");
      return;
    }
    if (
      fields.some((field) => new Set(field.options).size !== field.options.length)
    ) {
      setError("Options within each field must be unique.");
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const config: RegistrationFormConfig = {
        fields: fields.map((field) => ({
          ...field,
          label: field.label.trim(),
          options:
            field.type === "dropdown" || field.type === "radio"
              ? field.options.map((option) => option.trim()).filter(Boolean)
              : [],
        })),
      };
      const saved = await saveRegistrationForm(session.token, id, config);
      setFields(saved.fields);
      setSuccess("Registration form saved.");
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to save the registration form.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (checking || !session || loading) {
    return <EventPageLoading label="Loading form builder..." />;
  }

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
          <h1 className="mt-1 text-3xl font-bold text-[#172B3A]">
            Registration form
          </h1>
          <p className="mt-2 text-sm text-[#78838A]">{event?.title}</p>
        </div>
        <button
          type="button"
          onClick={addField}
          disabled={fields.length >= 40}
          className="inline-flex items-center gap-2 rounded-xl border border-[#172B3A]/15 bg-white px-4 py-3 text-sm font-bold text-[#172B3A] transition hover:bg-[#F5F0E8] disabled:opacity-50"
        >
          <Plus size={17} /> Add field
        </button>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <form
          onSubmit={submit}
          className="rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#172B3A]">
              Custom attendee questions
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#78838A]">
              Name, email, and phone are collected automatically. Add any
              additional questions and arrange them in display order.
            </p>
          </div>

          {error && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              {success}
            </p>
          )}

          {fields.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#172B3A]/20 px-5 py-12 text-center">
              <p className="font-semibold text-[#172B3A]">
                No custom questions
              </p>
              <p className="mt-1 text-sm text-[#78838A]">
                Add a field to tailor the attendee registration form.
              </p>
            </div>
          ) : (
            <ol className="space-y-4">
              {fields.map((field, index) => (
                <li
                  key={field.id}
                  className="rounded-2xl border border-[#172B3A]/10 p-4 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#78838A]">
                      Question {index + 1}
                    </span>
                    <div className="flex gap-1">
                      <IconButton
                        label="Move question up"
                        disabled={index === 0}
                        onClick={() => moveField(index, -1)}
                      >
                        <ArrowUp size={15} />
                      </IconButton>
                      <IconButton
                        label="Move question down"
                        disabled={index === fields.length - 1}
                        onClick={() => moveField(index, 1)}
                      >
                        <ArrowDown size={15} />
                      </IconButton>
                      <IconButton
                        label="Remove question"
                        tone="danger"
                        onClick={() =>
                          setFields((current) =>
                            current.filter((item) => item.id !== field.id),
                          )
                        }
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-[#172B3A]">
                      Question label
                      <input
                        required
                        maxLength={160}
                        value={field.label}
                        onChange={(event) =>
                          updateField(field.id, { label: event.target.value })
                        }
                        className={inputClass}
                        placeholder="e.g. Dietary requirements"
                      />
                    </label>
                    <label className="block text-sm font-semibold text-[#172B3A]">
                      Field type
                      <select
                        value={field.type}
                        onChange={(event) => {
                          const type = event.target.value as RegistrationFieldType;
                          updateField(field.id, {
                            type,
                            options:
                              type === "dropdown" || type === "radio"
                                ? field.options.length
                                  ? field.options
                                  : ["Option 1", "Option 2"]
                                : [],
                          });
                        }}
                        className={inputClass}
                      >
                        {fieldTypes.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {(field.type === "dropdown" || field.type === "radio") && (
                    <label className="mt-4 block text-sm font-semibold text-[#172B3A]">
                      Options <span className="font-normal text-[#78838A]">(one per line)</span>
                      <textarea
                        rows={3}
                        value={field.options.join("\n")}
                        onChange={(event) =>
                          updateField(field.id, {
                            options: event.target.value
                              .split("\n")
                              .map((option) => option.trim())
                              .filter(Boolean),
                          })
                        }
                        className={inputClass}
                        placeholder={"General\nStudent\nVIP"}
                      />
                    </label>
                  )}
                  <label className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#56636a]">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(event) =>
                        updateField(field.id, { required: event.target.checked })
                      }
                      className="h-4 w-4 accent-[#E47B59]"
                    />
                    Required question
                  </label>
                </li>
              ))}
            </ol>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#243e50] disabled:opacity-60"
          >
            <Save size={16} /> {saving ? "Saving form..." : "Save registration form"}
          </button>
        </form>

        <aside className="h-fit rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a9482c]">
            Preview
          </p>
          <h2 className="mt-2 text-xl font-bold text-[#172B3A]">
            Attendee information
          </h2>
          <p className="mt-1 text-xs text-[#78838A]">
            Preview of your custom fields in order.
          </p>
          <div className="mt-5 space-y-4">
            {fields.length === 0 ? (
              <p className="rounded-xl bg-[#F5F0E8] p-4 text-sm text-[#78838A]">
                Your custom questions will appear here.
              </p>
            ) : (
              fields.map((field) => (
                <PreviewField key={field.id} field={field} />
              ))
            )}
          </div>
        </aside>
      </div>
    </EventsWorkspace>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl border border-[#172B3A]/15 bg-white px-3.5 py-3 text-sm outline-none focus:border-[#E47B59]";

function IconButton({
  label,
  disabled,
  tone,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  tone?: "danger";
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-lg p-2 disabled:opacity-30 ${
        tone === "danger"
          ? "text-red-700 hover:bg-red-50"
          : "text-[#56636a] hover:bg-[#F5F0E8]"
      }`}
    >
      {children}
    </button>
  );
}

function PreviewField({ field }: { field: RegistrationFormField }) {
  const label = (
    <span className="text-sm font-semibold text-[#172B3A]">
      {field.label || "Question label"}
      {field.required && <span className="ml-1 text-[#E47B59]">*</span>}
    </span>
  );
  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2">
        <input type="checkbox" className="accent-[#E47B59]" />
        {label}
      </label>
    );
  }
  if (field.type === "radio") {
    return (
      <div className="space-y-2">
        {label}
        {(field.options.length ? field.options : ["Option 1", "Option 2"]).map(
          (option) => (
            <p key={option} className="flex items-center gap-2 text-sm text-[#56636a]">
              <span className="h-4 w-4 rounded-full border border-[#78838A]" />
              {option}
            </p>
          ),
        )}
      </div>
    );
  }
  return (
    <label className="block space-y-1">
      {label}
      <span className="block rounded-xl border border-[#172B3A]/15 bg-[#F5F0E8]/40 px-3 py-3 text-xs text-[#9aa2a7]">
        {field.type === "dropdown"
          ? `Select ${field.options[0] ?? "an option"}`
          : field.type}
      </span>
    </label>
  );
}
