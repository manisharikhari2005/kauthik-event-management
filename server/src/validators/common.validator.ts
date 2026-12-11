import { z } from "zod";

/** Reusable schemas. Domain schemas live in their own validator files. */

export const idParamSchema = z.object({
  id: z.string().uuid("Must be a valid UUID"),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const isoDateTimeSchema = z
  .string()
  .datetime({ offset: true, message: "Must be a valid ISO date and time" })
  .refine((value) => {
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})T/.exec(value);
    if (!dateParts) return false;

    const year = Number(dateParts[1]);
    const month = Number(dateParts[2]);
    const day = Number(dateParts[3]);
    const calendarDate = new Date(Date.UTC(year, month - 1, day));
    return (
      calendarDate.getUTCFullYear() === year &&
      calendarDate.getUTCMonth() + 1 === month &&
      calendarDate.getUTCDate() === day
    );
  }, "Must be a valid calendar date")
  .transform((value) => new Date(value));

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
