import { UniqueConstraintError } from "sequelize";
import { sequelize } from "../config/database";
import { Registration, TicketCategory } from "../models";
import { AppError } from "../utils/app-error";
import { getEvent } from "./event.service";
import type {
  CreateTicketCategoryInput,
  UpdateTicketCategoryInput,
} from "../validators/ticket.validator";

type TicketCategoryWithAvailability = ReturnType<
  TicketCategory["toJSON"]
> & {
  soldCount: number;
  remainingCapacity: number;
};

function translateDuplicateName(error: unknown): never {
  if (error instanceof UniqueConstraintError) {
    throw new AppError("A ticket category with this name already exists", 409);
  }
  throw error;
}

async function addAvailability(
  category: TicketCategory,
): Promise<TicketCategoryWithAvailability> {
  const soldCount = await Registration.count({
    where: { ticketCategoryId: category.id },
  });
  return Object.assign(category.toJSON(), {
    soldCount,
    remainingCapacity: Math.max(category.quantity - soldCount, 0),
  });
}

export async function listTicketCategories(
  organizationId: string,
  eventId: string,
): Promise<TicketCategoryWithAvailability[]> {
  await getEvent(organizationId, eventId);
  const categories = await TicketCategory.findAll({
    where: { eventId },
    order: [["createdAt", "ASC"]],
  });
  return Promise.all(categories.map(addAvailability));
}

export async function createTicketCategory(
  organizationId: string,
  eventId: string,
  input: CreateTicketCategoryInput,
): Promise<TicketCategoryWithAvailability> {
  await getEvent(organizationId, eventId);
  try {
    const category = await TicketCategory.create({ ...input, eventId });
    return addAvailability(category);
  } catch (error) {
    return translateDuplicateName(error);
  }
}

export async function updateTicketCategory(
  organizationId: string,
  eventId: string,
  ticketId: string,
  input: UpdateTicketCategoryInput,
): Promise<TicketCategoryWithAvailability> {
  await getEvent(organizationId, eventId);
  try {
    const category = await sequelize.transaction(async (transaction) => {
      const found = await TicketCategory.findOne({
        where: { id: ticketId, eventId },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!found) throw new AppError("Ticket category not found", 404);

      const soldCount = await Registration.count({
        where: { ticketCategoryId: found.id },
        transaction,
      });
      if (input.quantity !== undefined && input.quantity < soldCount) {
        throw new AppError(
          "Capacity cannot be lower than the number of registrations",
          409,
        );
      }
      const saleStartsAt =
        input.saleStartsAt === undefined
          ? found.saleStartsAt
          : input.saleStartsAt;
      const saleEndsAt =
        input.saleEndsAt === undefined ? found.saleEndsAt : input.saleEndsAt;
      if (
        saleStartsAt &&
        saleEndsAt &&
        saleEndsAt.getTime() <= saleStartsAt.getTime()
      ) {
        throw new AppError("Validation failed", 422, {
          saleEndsAt: ["Sale end must be after sale start"],
        });
      }
      await found.update(input, { transaction });
      return found;
    });
    return addAvailability(category);
  } catch (error) {
    return translateDuplicateName(error);
  }
}

export async function deleteTicketCategory(
  organizationId: string,
  eventId: string,
  ticketId: string,
): Promise<void> {
  await getEvent(organizationId, eventId);
  await sequelize.transaction(async (transaction) => {
    const category = await TicketCategory.findOne({
      where: { id: ticketId, eventId },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!category) throw new AppError("Ticket category not found", 404);

    const soldCount = await Registration.count({
      where: { ticketCategoryId: ticketId },
      transaction,
    });
    if (soldCount > 0) {
      throw new AppError(
        "Ticket categories with registrations cannot be deleted",
        409,
      );
    }
    await category.destroy({ transaction });
  });
}

export async function getPublicTicketCategories(eventId: string) {
  const categories = await TicketCategory.findAll({
    where: { eventId },
    order: [["createdAt", "ASC"]],
  });
  const now = new Date();
  return Promise.all(
    categories.map(async (category) => {
      const ticket = await addAvailability(category);
      const saleHasStarted =
        !category.saleStartsAt || category.saleStartsAt <= now;
      const saleHasNotEnded =
        !category.saleEndsAt || category.saleEndsAt > now;
      return {
        id: category.id,
        name: category.name,
        description: category.description,
        quantity: category.quantity,
        saleStartsAt: category.saleStartsAt,
        saleEndsAt: category.saleEndsAt,
        soldCount: ticket.soldCount,
        remainingCapacity: ticket.remainingCapacity,
        registrationOpen:
          ticket.remainingCapacity > 0 && saleHasStarted && saleHasNotEnded,
      };
    }),
  );
}

export async function findCategoryForRegistration(
  eventId: string,
  ticketCategoryId: string,
  transaction: import("sequelize").Transaction,
) {
  return TicketCategory.findOne({
    where: { id: ticketCategoryId, eventId },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}
