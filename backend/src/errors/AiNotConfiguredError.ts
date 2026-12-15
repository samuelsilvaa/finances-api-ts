import { AppError } from "./AppError.js";


// Erro para quando não há chave/modelo
export class AiNotConfiguredError extends AppError {
    constructor(message = "O serviço de inteligência artificial não está configurado no servidor.") {
        super(message, 503, 'AiNotConfiguredError')
    }
};