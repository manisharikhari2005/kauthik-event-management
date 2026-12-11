"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Eye, Plus, Save, Trash2 } from "lucide-react";
import { EventPhoto } from "@/components/events/event-photo";
import {
  EventPageLoading,
  EventsWorkspace,
} from "@/components/events/events-workspace";
import { useOrganizationSession } from "@/hooks/use-organization-session";
import { ApiError } from "@/lib/api-client";
import {
  getLandingPage,
  getOwnedEvent,
  saveLandingPage,
} from "@/services/platform.service";
import type {
  EventRecord,
  LandingPageConfig,
  LandingSectionType,
} from "@/types";

const sectionTypes: { value: LandingSectionType; title: string }[] = [
  { value: "about", title: "About" },
  { value: "schedule", title: "Schedule" },
  { value: "speakers", title: "Speakers" },
  { value: "sponsors", title: "Sponsors" },
  { value: "venue", title: "Venue" },
  { value: "faqs", title: "FAQs" },
  { value: "contact", title: "Contact" },
];

const landingTemplates = [
  {
    name: "Conference",
    theme: {
      primary: "#172B3A",
      background: "#F5F0E8",
      accent: "#E47B59",
      text: "#172B3A",
    },
    sections: ["about", "schedule", "speakers", "sponsors", "venue"] as const,
  },
  {
    name: "Community",
    theme: {
      primary: "#172B3A",
      background: "#F5F0E8",
      accent: "#557B70",
      text: "#172B3A",
    },
    sections: ["about", "faqs", "venue", "contact"] as const,
  },
  {
    name: "Workshop",
    theme: {
      primary: "#172B3A",
      background: "#F5F0E8",
      accent: "#B86343",
      text: "#172B3A",
    },
    sections: ["about", "schedule", "venue", "faqs"] as const,
  },
];

export default function LandingPageBuilder() {
  const { id } = useParams<{ id: string }>();
  const { session, checking } = useOrganizationSession();
  const [event, setEvent] = useState<EventRecord | null>(null);
  const [config, setConfig] = useState<LandingPageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [preview, setPreview] = useState(true);

  const load = useCallback(async () => {
    if (!session) return;
    try {
      const [eventRecord, landing] = await Promise.all([
        getOwnedEvent(session.token, id),
        getLandingPage(session.token, id),
      ]);
      setEvent(eventRecord);
      setConfig(
        landing.heading ? landing : { ...landing, heading: eventRecord.title },
      );
      setError("");
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to load the landing page settings.",
      );
    } finally {
      setLoading(false);
    }
  }, [id, session]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateConfig(update: Partial<LandingPageConfig>) {
    setConfig((current) => (current ? { ...current, ...update } : current));
    setSuccess("");
  }

  function addSection(type: LandingSectionType) {
    if (!config) return;
    const title = sectionTypes.find((item) => item.value === type)?.title ?? type;
    updateConfig({
      sections: [
        ...config.sections,
        { id: crypto.randomUUID(), type, title, content: "" },
      ],
    });
  }

  function applyTemplate(
    template: (typeof landingTemplates)[number],
  ) {
    if (
      config?.sections.length &&
      !window.confirm(
        "Replace the current sections with this template? Other page content will be kept.",
      )
    ) {
      return;
    }
    if (!config) return;
    setConfig({
      ...config,
      theme: template.theme,
      sections: template.sections.map((type) => ({
        id: crypto.randomUUID(),
        type,
        title: sectionTypes.find((section) => section.value === type)?.title ?? type,
        content: "",
      })),
    });
    setSuccess("");
  }

  async function submit(eventObject: FormEvent<HTMLFormElement>) {
    eventObject.preventDefault();
    if (!session || !config) return;
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const saved = await saveLandingPage(session.token, id, {
        ...config,
        highlights: config.highlights.map((item) => item.trim()).filter(Boolean),
        sections: config.sections.map((section) => ({
          ...section,
          title: section.title.trim(),
          content: section.content.trim(),
        })),
      });
      setConfig(saved);
      setSuccess("Landing page content saved.");
    } catch (reason) {
      setError(
        reason instanceof ApiError
          ? reason.message
          : "Unable to save the landing page content.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (checking || !session || loading) {
    return <EventPageLoading label="Loading landing page editor..." />;
  }
  if (!config) {
    return (
      <EventPageLoading label={error || "Landing page configuration unavailable"} />
    );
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
            Landing page builder
          </h1>
          <p className="mt-2 text-sm text-[#78838A]">
            Template-based content editor for {event?.title}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPreview((current) => !current)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#172B3A]/15 bg-white px-4 py-3 text-sm font-bold text-[#172B3A] hover:bg-[#F5F0E8]"
        >
          <Eye size={16} /> {preview ? "Hide preview" : "Show preview"}
        </button>
      </header>

      <div className={`grid items-start gap-6 ${preview ? "2xl:grid-cols-2" : ""}`}>
        <form
          onSubmit={submit}
          className="space-y-5 rounded-3xl border border-[#172B3A]/10 bg-white p-5 shadow-sm sm:p-7"
        >
          <section>
            <h2 className="text-lg font-bold text-[#172B3A]">Start with a layout</h2>
            <p className="mt-1 text-sm text-[#78838A]">
              Choose a starting structure, then customize each section.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {landingTemplates.map((template) => (
                <button
                  key={template.name}
                  type="button"
                  onClick={() => applyTemplate(template)}
                  className="rounded-xl border border-[#172B3A]/10 p-3 text-left transition hover:border-[#E47B59]/60 hover:bg-[#F5F0E8]"
                >
                  <EventPhoto
                    category={template.name}
                    alt={`${template.name} event landing page template`}
                    className="mb-3 h-16 w-full rounded-lg"
                    variant="preview"
                  />
                  <span
                    className="mb-2 flex h-7 gap-1 overflow-hidden rounded-md"
                    aria-hidden="true"
                  >
                    <span
                      className="flex-1"
                      style={{ backgroundColor: template.theme.primary }}
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: template.theme.accent }}
                    />
                    <span
                      className="flex-1"
                      style={{ backgroundColor: template.theme.background }}
                    />
                  </span>
                  <span className="text-sm font-bold text-[#172B3A]">
                    {template.name}
                  </span>
                  <span className="mt-1 block text-xs text-[#78838A]">
                    {template.sections.length} starter sections
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#172B3A]">Hero content</h2>
            <div className="mt-4 space-y-4">
              <EditorInput
                label="Heading"
                required
                maxLength={200}
                value={config.heading}
                onChange={(heading) => updateConfig({ heading })}
                placeholder={event?.title ?? "Event heading"}
              />
              <EditorTextarea
                label="Description"
                maxLength={5000}
                value={config.description}
                onChange={(description) => updateConfig({ description })}
                placeholder="Introduce your event to attendees."
              />
              <EditorTextarea
                label="Highlights (one per line)"
                rows={4}
                value={config.highlights.join("\n")}
                onChange={(value) =>
                  updateConfig({
                    highlights: value.split("\n").slice(0, 12),
                  })
                }
                placeholder={"Expert speakers\nNetworking opportunities\nHands-on sessions"}
              />
            </div>
          </section>

          <section className="border-t border-[#172B3A]/10 pt-5">
            <h2 className="text-lg font-bold text-[#172B3A]">Theme colors</h2>
            <p className="mt-1 text-xs text-[#78838A]">
              Use six-digit hex colors to customize the public event page.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["primary", "Primary"],
                  ["background", "Background"],
                  ["accent", "Accent"],
                  ["text", "Text"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-3 rounded-xl border border-[#172B3A]/10 p-3 text-sm font-semibold"
                >
                  <input
                    type="color"
                    value={config.theme[key]}
                    onChange={(event) =>
                      updateConfig({
                        theme: {
                          ...config.theme,
                          [key]: event.target.value,
                        },
                      })
                    }
                    className="h-9 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span>{label}</span>
                  <span className="ml-auto font-mono text-xs text-[#78838A]">
                    {config.theme[key]}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="border-t border-[#172B3A]/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#172B3A]">Page sections</h2>
                <p className="mt-1 text-xs text-[#78838A]">
                  Add content sections to the published event page.
                </p>
              </div>
              <select
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) {
                    addSection(event.target.value as LandingSectionType);
                    event.target.value = "";
                  }
                }}
                className="rounded-xl border border-[#172B3A]/15 bg-white px-3 py-2.5 text-sm font-semibold"
              >
                <option value="" disabled>
                  Add section
                </option>
                {sectionTypes.map((section) => (
                  <option key={section.value} value={section.value}>
                    {section.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 space-y-4">
              {config.sections.map((section) => (
                <article
                  key={section.id}
                  className="rounded-2xl border border-[#172B3A]/10 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-[#F5F0E8] px-3 py-1 text-xs font-bold capitalize text-[#56636a]">
                      {section.type}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateConfig({
                          sections: config.sections.filter(
                            (item) => item.id !== section.id,
                          ),
                        })
                      }
                      className="rounded-lg p-2 text-red-700 hover:bg-red-50"
                      aria-label={`Remove ${section.title} section`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <EditorInput
                    label="Section heading"
                    required
                    maxLength={120}
                    value={section.title}
                    onChange={(title) =>
                      updateConfig({
                        sections: config.sections.map((item) =>
                          item.id === section.id ? { ...item, title } : item,
                        ),
                      })
                    }
                  />
                  <EditorTextarea
                    label="Section content"
                    rows={4}
                    maxLength={10000}
                    value={section.content}
                    onChange={(content) =>
                      updateConfig({
                        sections: config.sections.map((item) =>
                          item.id === section.id ? { ...item, content } : item,
                        ),
                      })
                    }
                    placeholder={`Write the ${section.type} details here.`}
                  />
                </article>
              ))}
              {config.sections.length === 0 && (
                <p className="rounded-xl bg-[#F5F0E8] p-4 text-sm text-[#78838A]">
                  No sections added. Choose a section to begin.
                </p>
              )}
            </div>
          </section>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
              {error}
            </p>
          )}
          {success && (
            <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              {success}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#172B3A] px-5 py-3 text-sm font-bold text-white hover:bg-[#243e50] disabled:opacity-60"
          >
            <Save size={16} /> {saving ? "Saving page..." : "Save landing page"}
          </button>
        </form>

        {preview && (
          <aside className="overflow-hidden rounded-3xl border border-[#172B3A]/10 bg-white shadow-sm">
            <div
              className="p-6 sm:p-8"
              style={{
                backgroundColor: config.theme.background,
                color: config.theme.text,
              }}
            >
              <p
                className="text-xs font-bold uppercase tracking-[0.18em]"
                style={{ color: config.theme.accent }}
              >
                {event?.category || "Event"}
              </p>
              <h2
                className="mt-3 text-3xl font-extrabold tracking-tight"
                style={{ color: config.theme.primary }}
              >
                {config.heading || event?.title || "Your event heading"}
              </h2>
              <p className="mt-3 text-sm leading-6 opacity-80">
                {config.description || "A preview of your event description."}
              </p>
              <span
                className="mt-5 inline-flex rounded-xl px-4 py-2.5 text-sm font-bold text-white"
                style={{ backgroundColor: config.theme.accent }}
              >
                Register now
              </span>
              {config.highlights.filter(Boolean).length > 0 && (
                <div className="mt-6 grid gap-2">
                  {config.highlights
                    .filter(Boolean)
                    .map((highlight, index) => (
                      <p
                        key={`${highlight}-${index}`}
                        className="rounded-xl bg-white/70 p-3 text-sm font-semibold"
                      >
                        {highlight}
                      </p>
                    ))}
                </div>
              )}
            </div>
            <div className="space-y-4 p-6 sm:p-8">
              {config.sections.map((section) => (
                <article
                  key={section.id}
                  className="border-t border-[#172B3A]/10 pt-4"
                >
                  <p
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: config.theme.accent }}
                  >
                    {section.type}
                  </p>
                  <h3
                    className="mt-1 text-lg font-bold"
                    style={{ color: config.theme.text }}
                  >
                    {section.title || "Section heading"}
                  </h3>
                  <p
                    className="mt-2 whitespace-pre-wrap text-sm leading-6 opacity-80"
                    style={{ color: config.theme.text }}
                  >
                    {section.content || "Section content preview"}
                  </p>
                </article>
              ))}
              {!config.sections.length && (
                <p className="text-sm text-[#78838A]">
                  Added sections will appear in this preview.
                </p>
              )}
            </div>
          </aside>
        )}
      </div>
    </EventsWorkspace>
  );
}

const editorInputClass =
  "mt-2 w-full rounded-xl border border-[#172B3A]/15 px-3.5 py-3 text-sm outline-none focus:border-[#E47B59]";

function EditorInput({
  label,
  value,
  onChange,
  required = false,
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <label className="mt-4 block text-sm font-semibold text-[#172B3A]">
      {label}
      <input
        required={required}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={editorInputClass}
      />
    </label>
  );
}

function EditorTextarea({
  label,
  value,
  onChange,
  rows = 4,
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <label className="mt-4 block text-sm font-semibold text-[#172B3A]">
      {label}
      <textarea
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`${editorInputClass} resize-y`}
      />
    </label>
  );
}
