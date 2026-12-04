import type { Request, Response, NextFunction } from "express";
import * as z from "zod";
import { AppError } from "../errors/AppError.js";

// middleware de tratamento de erros, que recebe um erro, a requisição, a resposta e a próxima função do Express
export const errorHandler = (err: unknown, _req: Request, res: Response, next: NextFunction) => {

    // se a resposta já foi enviada, delega para o handler padrão do Express
    if(res.headersSent) {
        return next(err)
    }

    // se o erro for do tipo ZodError, retorna um status 400 com a mensagem de erro e os detalhes do erro
    if(err instanceof z.ZodError) {
        return res.status(400).json({
            message: "Erro de validação.",
            errors: z.flattenError(err)
        })
    }

    //  Erros operacionais da aplicação (AppError e subclasses como EmailAlreadyInUseError)
    if(err instanceof AppError) {
        return res.status(err.statusCode).json({
            message: err.message
        })
    }

    // JSON malformado enviado no body da requisição
    if(err instanceof SyntaxError && "status" in err && err.status === 400){
        return res.status(400).json({
            message: "JSON inválido no corpo da requisição."
        })
    }

    //  Qualquer erro inesperado
    console.error(err);
}