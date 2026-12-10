
import { Router } from "express";

import healthRouter from "./health.routes";
import authRouter from "./auth.routes";

const apiRouter = Router();

apiRouter.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    data: {
      name: "Kauthik API",
      version: "1.0.0",
    },
  });
});

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);

export default apiRouter;
