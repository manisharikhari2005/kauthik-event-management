import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../utils/app-error";

type RequestSchemas = {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
};

/**
 * Validates and replaces request parts with their parsed values.
 * Requests that fail validation never reach the controller.
 */
export function validate(schemas: RequestSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const errors: Record<string, string[]> = {};

    for (const part of ["body", "query", "params"] as const) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (result.success) {
        req[part] = result.data;
      } else {
        Object.assign(errors, result.error.flatten().fieldErrors);
      }
    }

    if (Object.keys(errors).length > 0) {
      next(new AppError("Validation failed", 422, errors));
      return;
    }

    next();
  };
}
