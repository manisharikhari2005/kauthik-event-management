import type { Request, Response } from "express";
import { env } from "../config/env";

/** Liveness check used by the client, Docker and any uptime monitor. */
export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      environment: env.NODE_ENV,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
}
