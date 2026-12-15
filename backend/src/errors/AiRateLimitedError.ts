import { AppError } from "./AppError.js";


// Erro para cota esgotada (Limite de requisição atingida)
export class AiRateLimitedError extends AppError {
    constructor(message = "Limite de requisições da inteligência artificial atingido. Tente novamente em alguns instantes."){
        super(message, 429, 'AiRateLimitedError')
    }
};