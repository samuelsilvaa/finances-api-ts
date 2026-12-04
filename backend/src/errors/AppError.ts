
// cria uma classe de erro personalizada que estende a classe Error
export class AppError extends Error {
    public readonly statusCode: number;

    constructor(message: string, statusCode: number, name: string) {
        super(message);
        this.statusCode = statusCode;
        this.name = new.target.name; // define o nome do erro como o nome da classe que o estende
    }
}