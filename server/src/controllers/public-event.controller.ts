import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";
import * as publicEventService from "../services/public-event.service";
import * as registrationService from "../services/registration.service";

function getSlug(req: Request): string {
  const { slug } = req.params;
  if (!slug) throw new AppError("Event slug is required", 400);
  return slug;
}

export const getPublicEvent = asyncHandler(
  async (req: Request, res: Response) => {
    const event = await publicEventService.getPublicEvent(getSlug(req));
    res.status(200).json({ success: true, data: event });
  },
);

export const createPublicRegistration = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await registrationService.createPublicRegistration(
      getSlug(req),
      req.body,
    );
    const { registration, ticketCategory } = result;
    res.status(201).json({
      success: true,
      data: {
        id: registration.id,
        attendeeName: registration.attendeeName,
        attendeeEmail: registration.attendeeEmail,
        createdAt: registration.createdAt,
        ticketCategory: {
          id: ticketCategory.id,
          name: ticketCategory.name,
        },
      },
    });
  },
);
