import { env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";



const connectionString = env.DATABASE_URL

// cria e instancia o cliente do Prisma com o adaptador PostgreSQL e a URL de conexão do banco de dados
export const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString })
})