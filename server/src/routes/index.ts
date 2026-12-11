
import { Router } from "express";

import healthRouter from "./health.routes";
import authRouter from "./auth.routes";
import eventRouter from "./event.routes";
import publicEventRouter from "./public-event.routes";
import dashboardRouter from "./dashboard.routes";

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
apiRouter.use("/events", eventRouter);
apiRouter.use("/public/events", publicEventRouter);
apiRouter.use("/dashboard", dashboardRouter);

export default apiRouter;
