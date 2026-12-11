import { z } from "zod";
import { EVENT_MODES, EVENT_STATUSES } from "../types/event";
import { isoDateTimeSchema } from "./common.validator";

const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required")
  .max(220)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens");

const timezoneSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .transform((value, context) => {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: value });
      return value;
    } catch (error) {
      if (error instanceof RangeError) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Must be a valid IANA timezone",
        });
        return z.NEVER;
      }
      throw error;
    }
  });

const eventFields = {
  title: z.string().trim().min(1, "Title is required").max(200),
  slug: slugSchema,
  description: z.string().trim().max(10000).nullable().optional(),
  category: z.string().trim().max(120).nullable().optional(),
  startAt: isoDateTimeSchema,
  endAt: isoDateTimeSchema,
  timezone: timezoneSchema,
  venue: z.string().trim().max(255).nullable().optional(),
  location: z.string().trim().max(255).nullable().optional(),
  eventMode: z.enum(EVENT_MODES),
  organizerName: z.string().trim().max(160).nullable().optional(),
  contactEmail: z.string().trim().email().max(255).nullable().optional(),
  bannerUrl: z
    .string()
    .trim()
    .url()
    .max(2048)
    .refine((value) => /^https?:\/\//i.test(value), "Must use an HTTP or HTTPS URL")
    .nullable()
    .optional(),
  status: z.enum(EVENT_STATUSES),
};

function validateDateOrder(
  value: { startAt?: Date; endAt?: Date },
  context: z.RefinementCtx,
): void {
  if (
    value.startAt &&
    value.endAt &&
    value.endAt.getTime() <= value.startAt.getTime()
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "End date must be after the start date",
      path: ["endAt"],
    });
  }
}

export const createEventSchema = z
  .object({
    ...eventFields,
    timezone: timezoneSchema.default("UTC"),
    eventMode: z.enum(EVENT_MODES).default("offline"),
    status: z.enum(EVENT_STATUSES).default("draft"),
  })
  .strict()
  .superRefine(validateDateOrder);

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .strict()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide at least one field to update",
        path: ["title"],
      });
    }

    validateDateOrder(value, context);
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
