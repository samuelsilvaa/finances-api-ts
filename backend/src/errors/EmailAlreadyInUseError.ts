
// Cria uma classe de erro personalizada para quando um email já está em uso
export class EmailAlreadyInUseError extends Error  {
    constructor() {
        super("Email já cadastrado.")
        this.name = 'EmailAlreadyInUseError'
    }
}