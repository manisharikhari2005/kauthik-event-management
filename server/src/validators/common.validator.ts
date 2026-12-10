import { z } from "zod";

/** Reusable schemas. Domain schemas live in their own validator files. */

export const idParamSchema = z.object({
  id: z.string().uuid("Must be a valid UUID"),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
