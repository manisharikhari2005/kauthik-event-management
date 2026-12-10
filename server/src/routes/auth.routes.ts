
import { Router } from "express";

import { signup, login } from "../controllers/auth.controller";
import { validate } from "../middleware/validate.middleware";
import { signupSchema, loginSchema } from "../validators/auth.validator";

const authRouter = Router();

authRouter.post(
  "/signup",
  validate({ body: signupSchema.shape.body }),
  signup,
);

authRouter.post(
  "/login",
  validate({ body: loginSchema.shape.body }),
  login,
);

export default authRouter;
