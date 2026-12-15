import { AppError } from "./AppError.js";

// Erro para quando a IA estiver indisponível
export class AiUnavailableError extends AppError {
    constructor(message = "O serviço de inteligência artificial está temporariamente indisponível. Tente novamente mais tarde.") {
        super(message, 503, 'AiUnavailableError')
    }
};