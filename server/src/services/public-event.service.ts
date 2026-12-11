import { Event, EventLandingPage, RegistrationForm } from "../models";
import { AppError } from "../utils/app-error";
import { getPublicTicketCategories } from "./ticket-category.service";

export async function getPublicEvent(slug: string) {
  const event = await Event.findOne({
    where: { slug, status: "published" },
    attributes: [
      "id",
      "title",
      "slug",
      "description",
      "category",
      "startAt",
      "endAt",
      "timezone",
      "venue",
      "location",
      "eventMode",
      "organizerName",
      "contactEmail",
      "bannerUrl",
      "status",
    ],
  });
  if (!event) throw new AppError("Published event not found", 404);

  const [ticketCategories, registrationForm, landingPage] = await Promise.all([
    getPublicTicketCategories(event.id),
    RegistrationForm.findOne({ where: { eventId: event.id } }),
    EventLandingPage.findOne({ where: { eventId: event.id } }),
  ]);
  return {
    event,
    ticketCategories,
    registrationForm: { fields: registrationForm?.fields ?? [] },
    landingPage: landingPage?.config ?? null,
  };
}
