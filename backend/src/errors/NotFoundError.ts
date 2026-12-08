import { AppError } from "./AppError.js";

// Cria a classe de erro para recursos não encontrado
export class NotFoundError extends AppError {
    constructor(message = "Recurso não encontrado") {
        super(message, 404, 'NotFoundError')
    }
}