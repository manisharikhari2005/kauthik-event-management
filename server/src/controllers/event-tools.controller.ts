import type { Request, Response } from "express";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";
import * as ticketService from "../services/ticket-category.service";
import * as registrationService from "../services/registration.service";
import { registrationListQuerySchema } from "../validators/registration.validator";

function getOrganizationId(req: Request): string {
  if (!req.auth?.userId) throw new AppError("Authentication required", 401);
  return req.auth.userId;
}

function getParam(req: Request, key: string): string {
  const value = req.params[key];
  if (!value) throw new AppError(`${key} is required`, 400);
  return value;
}

export const listTicketCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const categories = await ticketService.listTicketCategories(
      getOrganizationId(req),
      getParam(req, "eventId"),
    );
    res.status(200).json({ success: true, data: categories });
  },
);

export const createTicketCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await ticketService.createTicketCategory(
      getOrganizationId(req),
      getParam(req, "eventId"),
      req.body,
    );
    res.status(201).json({ success: true, data: category });
  },
);

export const updateTicketCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await ticketService.updateTicketCategory(
      getOrganizationId(req),
      getParam(req, "eventId"),
      getParam(req, "ticketId"),
      req.body,
    );
    res.status(200).json({ success: true, data: category });
  },
);

export const deleteTicketCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const ticketId = getParam(req, "ticketId");
    await ticketService.deleteTicketCategory(
      getOrganizationId(req),
      getParam(req, "eventId"),
      ticketId,
    );
    res.status(200).json({ success: true, data: { id: ticketId } });
  },
);

export const getRegistrationForm = asyncHandler(
  async (req: Request, res: Response) => {
    const form = await registrationService.getRegistrationForm(
      getOrganizationId(req),
      getParam(req, "eventId"),
    );
    res.status(200).json({ success: true, data: form });
  },
);

export const saveRegistrationForm = asyncHandler(
  async (req: Request, res: Response) => {
    const form = await registrationService.saveRegistrationForm(
      getOrganizationId(req),
      getParam(req, "eventId"),
      req.body,
    );
    res.status(200).json({ success: true, data: form });
  },
);

export const getLandingPage = asyncHandler(
  async (req: Request, res: Response) => {
    const page = await registrationService.getLandingPage(
      getOrganizationId(req),
      getParam(req, "eventId"),
    );
    res.status(200).json({ success: true, data: page });
  },
);

export const saveLandingPage = asyncHandler(
  async (req: Request, res: Response) => {
    const page = await registrationService.saveLandingPage(
      getOrganizationId(req),
      getParam(req, "eventId"),
      req.body,
    );
    res.status(200).json({ success: true, data: page });
  },
);

export const listRegistrations = asyncHandler(
  async (req: Request, res: Response) => {
    const registrations = await registrationService.listRegistrations(
      getOrganizationId(req),
      getParam(req, "eventId"),
      registrationListQuerySchema.parse(req.query),
    );
    res.status(200).json({ success: true, data: registrations });
  },
);

function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

function getTicketCategoryName(value: unknown): string | undefined {
  if (
    value &&
    typeof value === "object" &&
    "name" in value &&
    typeof value.name === "string"
  ) {
    return value.name;
  }
  return undefined;
}

export const exportRegistrations = asyncHandler(
  async (req: Request, res: Response) => {
    const registrations = await registrationService.exportRegistrations(
      getOrganizationId(req),
      getParam(req, "eventId"),
      registrationListQuerySchema.parse(req.query),
    );
    const header = [
      "Registration ID",
      "Attendee name",
      "Email",
      "Phone",
      "Ticket category",
      "Registered at",
      "Answers",
    ];
    const rows = registrations.map((registration) => {
      return [
        registration.id,
        registration.attendeeName,
        registration.attendeeEmail,
        registration.attendeePhone,
        getTicketCategoryName(registration.get("ticketCategory")),
        registration.createdAt.toISOString(),
        JSON.stringify(registration.answers),
      ].map(csvCell);
    });
    const csv = [
      header.map(csvCell).join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\r\n");
    res
      .status(200)
      .type("text/csv")
      .setHeader(
        "Content-Disposition",
        `attachment; filename="event-${getParam(req, "eventId")}-attendees.csv"`,
      )
      .send(csv);
  },
);

export const getDashboardSummary = asyncHandler(
  async (req: Request, res: Response) => {
    const summary = await registrationService.getDashboardSummary(
      getOrganizationId(req),
    );
    res.status(200).json({ success: true, data: summary });
  },
);
