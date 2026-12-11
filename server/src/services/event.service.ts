import { UniqueConstraintError } from "sequelize";
import { sequelize } from "../config/database";
import { Event, Registration } from "../models";
import { AppError } from "../utils/app-error";
import type {
  CreateEventInput,
  UpdateEventInput,
} from "../validators/event.validator";

function translateUniqueSlugError(error: unknown): never {
  if (error instanceof UniqueConstraintError) {
    throw new AppError("An event with this slug already exists", 409, {
      slug: ["This slug is already in use"],
    });
  }

  throw error;
}

export async function createEvent(
  organizationId: string,
  input: CreateEventInput,
): Promise<Event> {
  try {
    return await Event.create({
      ...input,
      organizationId,
    });
  } catch (error) {
    return translateUniqueSlugError(error);
  }
}

export async function listEvents(organizationId: string): Promise<Event[]> {
  return Event.findAll({
    where: { organizationId },
    order: [
      ["startAt", "ASC"],
      ["createdAt", "DESC"],
    ],
  });
}

export async function getEvent(
  organizationId: string,
  id: string,
): Promise<Event> {
  const event = await Event.findOne({ where: { id, organizationId } });
  if (!event) {
    throw new AppError("Event not found", 404);
  }
  return event;
}

export async function updateEvent(
  organizationId: string,
  id: string,
  input: UpdateEventInput,
): Promise<Event> {
  const event = await getEvent(organizationId, id);
  const startAt = input.startAt ?? event.startAt;
  const endAt = input.endAt ?? event.endAt;

  if (endAt.getTime() <= startAt.getTime()) {
    throw new AppError("Validation failed", 422, {
      endAt: ["End date must be after the start date"],
    });
  }

  try {
    return await event.update(input);
  } catch (error) {
    return translateUniqueSlugError(error);
  }
}

export async function deleteEvent(
  organizationId: string,
  id: string,
): Promise<void> {
  await sequelize.transaction(async (transaction) => {
    const event = await Event.findOne({
      where: { id, organizationId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!event) throw new AppError("Event not found", 404);

    const registrations = await Registration.count({
      where: { eventId: id },
      transaction,
    });
    if (registrations > 0) {
      throw new AppError("Events with registrations cannot be deleted", 409);
    }
    await event.destroy({ transaction });
  });
}
