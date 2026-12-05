import { Router } from "express"
import { authUserController } from "../controllers/auth.controller.js"


const authRouter = Router()


authRouter.post("/login", authUserController)

export default authRouter;