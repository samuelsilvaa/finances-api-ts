import type { Request, Response } from "express"
import { loginUserSchema } from "../schemas/user.schema.js"
import { authUser } from "../services/auth.service.js"


// Cria o controller de login
export const authUserController = async (req: Request, res: Response) => {
    const tokenData = loginUserSchema.parse(req.body)

    const user = await authUser(tokenData)

    res.status(200).json(user)
}