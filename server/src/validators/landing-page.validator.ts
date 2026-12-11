import { z } from "zod";
import { LANDING_SECTION_TYPES } from "../types/registration";
import { eventIdParamsSchema } from "./ticket.validator";

const themeColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const landingSectionSchema = z
  .object({
    id: z.string().uuid(),
    type: z.enum(LANDING_SECTION_TYPES),
    title: z.string().trim().min(1).max(120),
    content: z.string().trim().max(10000),
  })
  .strict();

export const landingPageSchema = z
  .object({
    heading: z.string().trim().min(1).max(200),
    description: z.string().trim().max(5000),
    highlights: z.array(z.string().trim().min(1).max(200)).max(12),
    theme: z
      .object({
        primary: themeColorSchema,
        background: themeColorSchema,
        accent: themeColorSchema,
        text: themeColorSchema,
      })
      .strict(),
    sections: z.array(landingSectionSchema).max(20),
  })
  .strict()
  .superRefine((config, context) => {
    const ids = config.sections.map((section) => section.id);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Section IDs must be unique",
        path: ["sections"],
      });
    }
  });

export const landingPageParamsSchema = eventIdParamsSchema;
export type LandingPageInput = z.infer<typeof landingPageSchema>;
