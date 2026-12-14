import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import { getMonthlySummaryController } from "../controllers/summary.controller.js";


const summaryRouter = Router();
summaryRouter.use(authMiddleware);


summaryRouter.get("/", getMonthlySummaryController);


export { summaryRouter };