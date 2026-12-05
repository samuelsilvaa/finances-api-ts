import { AppError } from "./AppError.js";


export class UnauthorizedError extends AppError {
    constructor() {
        super("Não autorizado", 401, 'UnauthorizedError')
    }
}