import type { Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { asyncHandler } from "../utils/async-handler";
import * as eventService from "../services/event.service";

function getOrganizationId(req: Request): string {
  if (!req.auth?.userId) {
    throw new AppError("Authentication required", 401);
  }
  return req.auth.userId;
}

function getEventId(req: Request): string {
  const { id } = req.params;
  if (!id) {
    throw new AppError("Event ID is required", 400);
  }
  return id;
}

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.createEvent(
    getOrganizationId(req),
    req.body,
  );
  res.status(201).json({ success: true, data: event });
});

export const listEvents = asyncHandler(async (req: Request, res: Response) => {
  const events = await eventService.listEvents(getOrganizationId(req));
  res.status(200).json({ success: true, data: events });
});

export const getEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.getEvent(
    getOrganizationId(req),
    getEventId(req),
  );
  res.status(200).json({ success: true, data: event });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.updateEvent(
    getOrganizationId(req),
    getEventId(req),
    req.body,
  );
  res.status(200).json({ success: true, data: event });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  const id = getEventId(req);
  await eventService.deleteEvent(getOrganizationId(req), id);
  res.status(200).json({
    success: true,
    data: { id },
  });
});
