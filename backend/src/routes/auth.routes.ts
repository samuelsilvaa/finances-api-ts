import { Router } from "express"
import { authUserController, getMeController } from "../controllers/auth.controller.js"
import { authMiddleware } from "../middlewares/authenticate.js"


const authRouter = Router()

authRouter.get("/me", authMiddleware, getMeController)

authRouter.post("/login", authUserController)

export default authRouter;