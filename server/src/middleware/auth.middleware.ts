import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/app-error";

type AccessTokenPayload = JwtPayload & {
  sub: string;
  role?: string;
};

/**
 * Verifies `Authorization: Bearer <token>` and attaches the principal.
 * Put it in front of any protected route once business routes exist.
 */
export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    next(new AppError("Authentication required", 401));
    return;
  }

  const token = header.slice("Bearer ".length).trim();

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
    req.auth = { userId: payload.sub, role: payload.role ?? "user" };
    next();
  } catch {
    next(new AppError("Invalid or expired token", 401));
  }
}

/** Restricts a route to the given roles. Use after `authenticate`. */
export function authorize(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      next(new AppError("Forbidden", 403));
      return;
    }
    next();
  };
}
