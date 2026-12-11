import { Router } from "express";
import { getDashboardSummary } from "../controllers/event-tools.controller";
import { authenticate, authorize } from "../middleware/auth.middleware";

const dashboardRouter = Router();

dashboardRouter.use(authenticate, authorize("organization"));
dashboardRouter.get("/summary", getDashboardSummary);

export default dashboardRouter;
