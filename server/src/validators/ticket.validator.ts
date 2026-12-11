import { z } from "zod";
import { isoDateTimeSchema } from "./common.validator";

const ticketFields = {
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(2000).nullable().optional(),
  quantity: z.number().int().min(1).max(1_000_000),
  saleStartsAt: isoDateTimeSchema.nullable().optional(),
  saleEndsAt: isoDateTimeSchema.nullable().optional(),
};

function validateSaleWindow(
  value: { saleStartsAt?: Date | null; saleEndsAt?: Date | null },
  context: z.RefinementCtx,
): void {
  if (
    value.saleStartsAt &&
    value.saleEndsAt &&
    value.saleEndsAt.getTime() <= value.saleStartsAt.getTime()
  ) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Sale end must be after sale start",
      path: ["saleEndsAt"],
    });
  }
}

export const createTicketCategorySchema = z
  .object(ticketFields)
  .strict()
  .superRefine(validateSaleWindow);

export const updateTicketCategorySchema = z
  .object(ticketFields)
  .partial()
  .strict()
  .superRefine((value, context) => {
    if (Object.keys(value).length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide at least one field to update",
        path: ["name"],
      });
    }
    validateSaleWindow(value, context);
  });

export const ticketCategoryParamsSchema = z.object({
  eventId: z.string().uuid(),
  ticketId: z.string().uuid(),
});

export const eventIdParamsSchema = z.object({
  eventId: z.string().uuid(),
});

export type CreateTicketCategoryInput = z.infer<
  typeof createTicketCategorySchema
>;
export type UpdateTicketCategoryInput = z.infer<
  typeof updateTicketCategorySchema
>;
