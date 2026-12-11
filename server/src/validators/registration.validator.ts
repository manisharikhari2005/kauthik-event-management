import { z } from "zod";
import { REGISTRATION_FIELD_TYPES } from "../types/registration";
import { eventIdParamsSchema } from "./ticket.validator";

const registrationFieldSchema = z
  .object({
    id: z.string().uuid(),
    label: z.string().trim().min(1).max(160),
    type: z.enum(REGISTRATION_FIELD_TYPES),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1).max(120)).max(50).default([]),
  })
  .strict()
  .superRefine((field, context) => {
    if (
      (field.type === "dropdown" || field.type === "radio") &&
      field.options.length < 2
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Dropdown and radio fields need at least two options",
        path: ["options"],
      });
    }
    if (
      field.type !== "dropdown" &&
      field.type !== "radio" &&
      field.options.length > 0
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Options are only supported for dropdown and radio fields",
        path: ["options"],
      });
    }
    if (new Set(field.options).size !== field.options.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Options must be unique",
        path: ["options"],
      });
    }
  });

export const registrationFormSchema = z
  .object({
    fields: z.array(registrationFieldSchema).max(40),
  })
  .strict()
  .superRefine((form, context) => {
    const ids = form.fields.map((field) => field.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Registration field IDs must be unique",
        path: ["fields"],
      });
    }
  });

export const publicRegistrationParamsSchema = z.object({
  slug: z.string().trim().min(1).max(220),
});

export const createRegistrationSchema = z
  .object({
    ticketCategoryId: z.string().uuid(),
    attendeeName: z.string().trim().min(2).max(160),
    attendeeEmail: z
      .string()
      .trim()
      .email()
      .max(255)
      .transform((email) => email.toLowerCase()),
    attendeePhone: z.string().trim().max(40).nullable().optional(),
    answers: z.record(z.string(), z.unknown()).default({}),
  })
  .strict();

export const registrationListQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  ticketCategoryId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

export const registrationListParamsSchema = eventIdParamsSchema;

export type RegistrationFormInput = z.infer<typeof registrationFormSchema>;
export type CreateRegistrationInput = z.infer<typeof createRegistrationSchema>;
export type RegistrationListQuery = z.infer<
  typeof registrationListQuerySchema
>;
