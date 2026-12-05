import { AppError } from "./AppError.js";

// lança um error para email e senha 
export class InvalidCredentialsError extends AppError {
    constructor() {
        super("Credenciais inválidas", 401, 'InvalidCredentialsError')
    }
}