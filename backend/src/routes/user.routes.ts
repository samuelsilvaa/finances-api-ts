import { Router } from "express";
import { createUserController } from "../controllers/user.controller.js";


const userRouter = Router();

// Define a rota POST para criar um usuário, chamando o controller createUserController
userRouter.post("/", createUserController);

export default userRouter;