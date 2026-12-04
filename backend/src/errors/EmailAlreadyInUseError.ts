import { AppError } from "./AppError.js"

// Cria uma classe de erro personalizada para quando um email já está em uso
export class EmailAlreadyInUseError extends AppError  {
    constructor() {
        super("E-mail já cadastrado.", 409, 'EmailAlreadyInUseError');
    }
}