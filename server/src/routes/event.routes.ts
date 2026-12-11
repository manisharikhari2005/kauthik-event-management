import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  updateEvent,
} from "../controllers/event.controller";
import {
  createTicketCategory,
  deleteTicketCategory,
  exportRegistrations,
  getLandingPage,
  getRegistrationForm,
  listRegistrations,
  listTicketCategories,
  saveLandingPage,
  saveRegistrationForm,
  updateTicketCategory,
} from "../controllers/event-tools.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { idParamSchema } from "../validators/common.validator";
import {
  createEventSchema,
  updateEventSchema,
} from "../validators/event.validator";
import {
  createTicketCategorySchema,
  eventIdParamsSchema,
  ticketCategoryParamsSchema,
  updateTicketCategorySchema,
} from "../validators/ticket.validator";
import {
  registrationFormSchema,
  registrationListParamsSchema,
  registrationListQuerySchema,
} from "../validators/registration.validator";
import {
  landingPageParamsSchema,
  landingPageSchema,
} from "../validators/landing-page.validator";

const eventRouter = Router();

eventRouter.use(authenticate, authorize("organization"));

eventRouter.get(
  "/:eventId/tickets",
  validate({ params: eventIdParamsSchema }),
  listTicketCategories,
);
eventRouter.post(
  "/:eventId/tickets",
  validate({
    params: eventIdParamsSchema,
    body: createTicketCategorySchema,
  }),
  createTicketCategory,
);
eventRouter.patch(
  "/:eventId/tickets/:ticketId",
  validate({
    params: ticketCategoryParamsSchema,
    body: updateTicketCategorySchema,
  }),
  updateTicketCategory,
);
eventRouter.delete(
  "/:eventId/tickets/:ticketId",
  validate({ params: ticketCategoryParamsSchema }),
  deleteTicketCategory,
);
eventRouter.get(
  "/:eventId/registration-form",
  validate({ params: eventIdParamsSchema }),
  getRegistrationForm,
);
eventRouter.put(
  "/:eventId/registration-form",
  validate({
    params: eventIdParamsSchema,
    body: registrationFormSchema,
  }),
  saveRegistrationForm,
);
eventRouter.get(
  "/:eventId/landing-page",
  validate({ params: landingPageParamsSchema }),
  getLandingPage,
);
eventRouter.put(
  "/:eventId/landing-page",
  validate({
    params: landingPageParamsSchema,
    body: landingPageSchema,
  }),
  saveLandingPage,
);
eventRouter.get(
  "/:eventId/registrations/export",
  validate({
    params: registrationListParamsSchema,
    query: registrationListQuerySchema,
  }),
  exportRegistrations,
);
eventRouter.get(
  "/:eventId/registrations",
  validate({
    params: registrationListParamsSchema,
    query: registrationListQuerySchema,
  }),
  listRegistrations,
);

eventRouter.post("/", validate({ body: createEventSchema }), createEvent);
eventRouter.get("/", listEvents);
eventRouter.get(
  "/:id",
  validate({ params: idParamSchema }),
  getEvent,
);
eventRouter.patch(
  "/:id",
  validate({ params: idParamSchema, body: updateEventSchema }),
  updateEvent,
);
eventRouter.delete(
  "/:id",
  validate({ params: idParamSchema }),
  deleteEvent,
);

export default eventRouter;
