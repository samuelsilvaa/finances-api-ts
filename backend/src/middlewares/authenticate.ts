import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../errors/UnauthorizedError.js";
import type { JwtPayload } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";




export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    // Ler o header authorization
    const authHeader = req.headers.authorization;

    if(!authHeader) {
        throw new UnauthorizedError()
    }

    // conferir se começa com Bearer e tem um token depois
    const parts = authHeader.split(' ')

    if(parts.length !== 2) {
        throw new UnauthorizedError()
    }

    const [scheme, token] = parts;

    if(scheme !== "Bearer" || !token) {
        throw new UnauthorizedError()
    }

    // verifica o token restringindo o algoritmo e capturar erros do JWT
    let decoded: string | JwtPayload

    try {
        decoded = jwt.verify(token, env.JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch {
        throw new UnauthorizedError()
    }

    //  Conferir se o resultado é um objeto e se 'sub' é uma string
    if(typeof decoded !== 'object' || decoded === null || typeof decoded.sub !== 'string') {
        throw new UnauthorizedError(); // payload inválido
    }


    //guardar o id em req.userId e chamar o next
    req.userId = decoded.sub

    return next()

}