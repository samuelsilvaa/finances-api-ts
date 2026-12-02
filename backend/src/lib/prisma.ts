import "dotenv/config"
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL

// verifica se a variável de ambiente DATABASE_URL está definida, caso contrário lança um erro
if (!connectionString) {
    throw new Error("A variável de ambiente DATABASE_URL não está definida.")
}


// cria e instancia o cliente do Prisma com o adaptador PostgreSQL e a URL de conexão do banco de dados
export const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString })
})