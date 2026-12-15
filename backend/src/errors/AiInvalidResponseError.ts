import { AppError } from "./AppError.js";

//Erro para quando a IA não processar a resposta
export class AiInvalidResponseError extends AppError {
    constructor(message = "Não foi possível processar a resposta da inteligência artificial.") {
        super(message, 502, 'AiInvalidResponseError')
    }
}