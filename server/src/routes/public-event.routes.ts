import { Router } from "express";
import {
  createPublicRegistration,
  getPublicEvent,
} from "../controllers/public-event.controller";
import { validate } from "../middleware/validate.middleware";
import {
  createRegistrationSchema,
  publicRegistrationParamsSchema,
} from "../validators/registration.validator";

const publicEventRouter = Router();

publicEventRouter.get(
  "/:slug",
  validate({ params: publicRegistrationParamsSchema }),
  getPublicEvent,
);
publicEventRouter.post(
  "/:slug/registrations",
  validate({
    params: publicRegistrationParamsSchema,
    body: createRegistrationSchema,
  }),
  createPublicRegistration,
);

export default publicEventRouter;
