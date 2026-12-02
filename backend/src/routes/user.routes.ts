import { Router } from "express";
import { createUserController } from "../controllers/user.controller.js";


const router = Router();

// Define a rota POST para criar um usuário, chamando o controller createUserController
router.post("/", createUserController);

export default router;