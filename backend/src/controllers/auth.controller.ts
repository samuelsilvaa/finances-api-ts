import type { Request, Response } from "express"
import { loginUserSchema } from "../schemas/user.schema.js"
import { authUser } from "../services/auth.service.js"
import { getUserById } from "../services/user.service.js"
import { getAuthenticatedUserId } from "../utils/get-authenticated-user-id.js"

// Cria o controller de login
export const authUserController = async (req: Request, res: Response) => {
    const tokenData = loginUserSchema.parse(req.body)

    const user = await authUser(tokenData)

    res.status(200).json(user)
}



export const getMeController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req)

    const user  = await getUserById(userId)

    return res.status(200).json(user)
}