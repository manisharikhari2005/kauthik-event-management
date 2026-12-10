import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";

/** Turns an unmatched route into a consistent 404 response. */
export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
}
