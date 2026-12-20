import { AppError } from "./AppError.js";

// Disparado quando a frase do usuário não contém um valor
export class AmountNotFoundError extends AppError {
    constructor(message = "Não foi possível identificar o valor na frase. Exemplo: 'gastei 45 no mercado'.") {
        super(message, 422, 'AmountNotFoundError')
    }
}