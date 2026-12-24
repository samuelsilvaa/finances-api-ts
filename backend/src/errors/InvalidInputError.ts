import { AppError } from "./AppError.js";

// lança erro para entrada inválida no lado do cliente
export class InvalidInputError extends AppError {
    constructor(message = 'Entrada inválida') {
        super(message, 400, 'InvalidInputError')
    }
}