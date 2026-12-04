import type { Request, Response } from "express";
import { createUser } from "../services/user.service.js";
import { createUserSchema } from "../schemas/user.schema.js";

// Cria um controller para criar um usuário
export const createUserController = async (req: Request, res: Response) => {

    const data = createUserSchema.parse(req.body)

    const user = await createUser(data)

    res.status(201).json(user)

}