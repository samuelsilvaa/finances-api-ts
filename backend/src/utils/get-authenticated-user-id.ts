import type { Request } from "express"
import { UnauthorizedError } from "../errors/UnauthorizedError.js"

//Função auxiliar para extrair e garantir o userId autenticado (evita repetir o if nas 5 funções)
export const getAuthenticatedUserId = (req: Request) => {
    const userId = req.userId

    if(!userId) {
        throw new UnauthorizedError()
    }

    return userId
}

