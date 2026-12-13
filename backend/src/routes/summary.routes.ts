import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import { getMonthlySummaryController } from "../controllers/summary.controller.js";


const summaryRoutes = Router();
summaryRoutes.use(authMiddleware);


summaryRoutes.get("/", getMonthlySummaryController);


export { summaryRoutes };