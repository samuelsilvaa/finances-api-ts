import { Router } from "express";
import { authMiddleware } from "../middlewares/authenticate.js";
import { createTransactionDraftController } from "../controllers/ai.controller.js";


const aiRouter = Router()

aiRouter.use(authMiddleware)

aiRouter.post("/transactions/draft", createTransactionDraftController)

export { aiRouter }