import {
  Op,
  UniqueConstraintError,
  type WhereOptions,
} from "sequelize";
import { z } from "zod";
import { sequelize } from "../config/database";
import {
  Event,
  EventLandingPage,
  Registration,
  RegistrationForm,
  TicketCategory,
} from "../models";
import type {
  LandingPageConfig,
  RegistrationAnswer,
  RegistrationFormConfig,
} from "../types/registration";
import { AppError } from "../utils/app-error";
import type {
  CreateRegistrationInput,
  RegistrationFormInput,
  RegistrationListQuery,
} from "../validators/registration.validator";
import { getEvent } from "./event.service";
import { findCategoryForRegistration } from "./ticket-category.service";

export async function getRegistrationForm(
  organizationId: string,
  eventId: string,
): Promise<RegistrationFormConfig> {
  await getEvent(organizationId, eventId);
  const form = await RegistrationForm.findOne({ where: { eventId } });
  return { fields: form?.fields ?? [] };
}

export async function saveRegistrationForm(
  organizationId: string,
  eventId: string,
  input: RegistrationFormInput,
): Promise<RegistrationFormConfig> {
  await getEvent(organizationId, eventId);
  const [form] = await RegistrationForm.findOrCreate({
    where: { eventId },
    defaults: { eventId, fields: input.fields },
  });
  await form.update({ fields: input.fields });
  return { fields: form.fields };
}

const defaultLandingConfig: LandingPageConfig = {
  heading: "",
  description: "",
  highlights: [],
  theme: {
    primary: "#172B3A",
    background: "#F5F0E8",
    accent: "#E47B59",
    text: "#172B3A",
  },
  sections: [],
};

export async function getLandingPage(
  organizationId: string,
  eventId: string,
): Promise<LandingPageConfig> {
  await getEvent(organizationId, eventId);
  const page = await EventLandingPage.findOne({ where: { eventId } });
  return page?.config ?? defaultLandingConfig;
}

export async function saveLandingPage(
  organizationId: string,
  eventId: string,
  config: LandingPageConfig,
): Promise<LandingPageConfig> {
  await getEvent(organizationId, eventId);
  const [page] = await EventLandingPage.findOrCreate({
    where: { eventId },
    defaults: { eventId, config },
  });
  await page.update({ config });
  return page.config;
}

function hasValue(value: unknown): boolean {
  return value !== undefined && value !== null && value !== "";
}

function answerValueIsValid(
  type: string,
  value: unknown,
  options: string[],
): value is string | number | boolean {
  let schema: z.ZodTypeAny;
  if (typeof value === "string") {
    if (type === "email") schema = z.string().email().max(320);
    else if (type === "date") {
      schema = z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .refine((date) => {
          const parsed = new Date(`${date}T00:00:00.000Z`);
          return (
            !Number.isNaN(parsed.getTime()) &&
            parsed.toISOString().slice(0, 10) === date
          );
        });
    }
    else if (type === "dropdown" || type === "radio") {
      schema = z.string().refine((option) => options.includes(option));
    }
    else {
      schema = z.string().max(type === "phone" ? 40 : 5000);
    }
    if (!schema.safeParse(value).success) return false;
    if (type === "dropdown" || type === "radio") {
      return options.includes(value);
    }
    return ["text", "long_text", "phone", "email", "date"].includes(type);
  }
  if (type === "number") {
    return z.number().finite().safeParse(value).success;
  }
  return type === "checkbox" && z.boolean().safeParse(value).success;
}

function validateAnswers(
  config: RegistrationFormConfig,
  answers: Record<string, unknown>,
): RegistrationAnswer[] {
  const fields = config.fields;
  const allowedIds = new Set(fields.map((field) => field.id));
  const unexpected = Object.keys(answers).find((key) => !allowedIds.has(key));
  if (unexpected) {
    throw new AppError("Registration answers contain an unknown field", 422, {
      answers: ["Remove fields that are not part of this event's registration form"],
    });
  }

  const result: RegistrationAnswer[] = [];
  for (const field of fields) {
    const value = answers[field.id];
    if (
      !hasValue(value) ||
      (field.type === "checkbox" && field.required && value !== true)
    ) {
      if (field.required) {
        throw new AppError("Validation failed", 422, {
          [field.id]: [`${field.label} is required`],
        });
      }
      continue;
    }
    if (!answerValueIsValid(field.type, value, field.options)) {
      throw new AppError("Validation failed", 422, {
        [field.id]: [`${field.label} has an invalid value`],
      });
    }
    result.push({ fieldId: field.id, label: field.label, value });
  }
  return result;
}

export async function createPublicRegistration(
  slug: string,
  input: CreateRegistrationInput,
): Promise<{
  registration: Registration;
  ticketCategory: { id: string; name: string };
}> {
  try {
    return await sequelize.transaction(async (transaction) => {
      const event = await Event.findOne({
        where: { slug, status: "published" },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!event) throw new AppError("Published event not found", 404);

      const category = await findCategoryForRegistration(
        event.id,
        input.ticketCategoryId,
        transaction,
      );
      if (!category) throw new AppError("Ticket category not found", 404);

      const now = new Date();
      if (category.saleStartsAt && category.saleStartsAt > now) {
        throw new AppError("Registration has not opened for this ticket", 409);
      }
      if (category.saleEndsAt && category.saleEndsAt <= now) {
        throw new AppError("Registration has closed for this ticket", 409);
      }

      const soldCount = await Registration.count({
        where: { ticketCategoryId: category.id },
        transaction,
      });
      if (soldCount >= category.quantity) {
        throw new AppError("This ticket category is sold out", 409);
      }

      const registrationForm = await RegistrationForm.findOne({
        where: { eventId: event.id },
        transaction,
      });
      const answers = validateAnswers(
        { fields: registrationForm?.fields ?? [] },
        input.answers,
      );

      const registration = await Registration.create(
        {
          eventId: event.id,
          ticketCategoryId: category.id,
          attendeeName: input.attendeeName,
          attendeeEmail: input.attendeeEmail,
          attendeePhone: input.attendeePhone ?? null,
          answers,
        },
        { transaction },
      );
      return {
        registration,
        ticketCategory: { id: category.id, name: category.name },
      };
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      throw new AppError(
        "This email address is already registered for the event",
        409,
        { attendeeEmail: ["This email is already registered"] },
      );
    }
    throw error;
  }
}

function registrationWhere(
  eventId: string,
  query: RegistrationListQuery,
): WhereOptions {
  const clauses: WhereOptions[] = [{ eventId }];
  if (query.ticketCategoryId) {
    clauses.push({ ticketCategoryId: query.ticketCategoryId });
  }
  if (query.search) {
    const search = `%${query.search.replace(/[%_]/g, "\\$&")}%`;
    clauses.push({
      [Op.or]: [
        { attendeeName: { [Op.iLike]: search } },
        { attendeeEmail: { [Op.iLike]: search } },
        { attendeePhone: { [Op.iLike]: search } },
      ],
    });
  }
  return { [Op.and]: clauses };
}

export async function listRegistrations(
  organizationId: string,
  eventId: string,
  query: RegistrationListQuery,
) {
  await getEvent(organizationId, eventId);
  const where = registrationWhere(eventId, query);
  const result = await Registration.findAndCountAll({
    where,
    include: [
      {
        model: TicketCategory,
        as: "ticketCategory",
        attributes: ["id", "name"],
      },
    ],
    order: [["createdAt", "DESC"]],
    limit: query.limit,
    offset: (query.page - 1) * query.limit,
  });
  return {
    registrations: result.rows,
    total: result.count,
    page: query.page,
    limit: query.limit,
  };
}

export async function exportRegistrations(
  organizationId: string,
  eventId: string,
  query: RegistrationListQuery,
) {
  await getEvent(organizationId, eventId);
  return Registration.findAll({
    where: registrationWhere(eventId, query),
    include: [
      {
        model: TicketCategory,
        as: "ticketCategory",
        attributes: ["name"],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
}

export async function getDashboardSummary(organizationId: string) {
  const events = await Event.findAll({
    where: { organizationId },
    attributes: [
      "id",
      "title",
      "slug",
      "status",
      "startAt",
      "timezone",
      "category",
      "createdAt",
    ],
    order: [["createdAt", "DESC"]],
  });
  const eventIds = events.map((event) => event.id);
  const [registrationCount, upcoming, recentRegistrations] =
    eventIds.length > 0
      ? await Promise.all([
          Registration.count({ where: { eventId: { [Op.in]: eventIds } } }),
          Promise.resolve(
            events
              .filter(
                (event) =>
                  event.status === "published" && event.startAt > new Date(),
              )
              .sort((left, right) => left.startAt.getTime() - right.startAt.getTime())
              .slice(0, 5),
          ),
          Registration.findAll({
            where: { eventId: { [Op.in]: eventIds } },
            include: [
              {
                model: Event,
                as: "event",
                attributes: ["id", "title"],
                where: { organizationId },
              },
              {
                model: TicketCategory,
                as: "ticketCategory",
                attributes: ["name"],
              },
            ],
            order: [["createdAt", "DESC"]],
            limit: 6,
          }),
        ])
      : [0, [], []];

  return {
    totalEvents: events.length,
    publishedEvents: events.filter((event) => event.status === "published")
      .length,
    totalRegistrations: registrationCount,
    upcomingEvents: upcoming,
    recentEvents: events.slice(0, 5),
    recentRegistrations,
  };
}
