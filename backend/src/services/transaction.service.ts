import { NotFoundError } from "../errors/NotFoundError.js";
import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js"
import type { CreateTransactionInput, ListTransactionsQueryInput, UpdateTransactionInput } from "../schemas/transaction.schema.js";


// Helper 1: Garante que a categoria existe E pertence ao usuário logado
const ensureCategoryOwnership = async (userId: string, categoryId: string) => {
    const category = await prisma.category.findFirst({
        where: {
            id: categoryId,
            userId
        },
    });

    if (!category) {
        throw new NotFoundError("Categoria não encontrada")
    }

    return category
}

// Helper 2: Traduz erros conhecidos do Prisma em erros da aplicação com retorno ': never'
const handlePrismaError = (error: unknown): never => {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // P2025: Registro não encontrado para update ou delete
        if (error.code === 'P2025') {
            throw new NotFoundError("Transação não encontrada")
        }

        // P2003: Falha de chave estrangeira (ex: categoria apagada milissegundos antes de salvar)
        if (error.code === 'P2003') {
            throw new NotFoundError("Categoria não encontrada")
        }
    }

    // Se for qualquer outro erro inesperado, relança para o errorHandler global tratar (500)
    throw error;
}


//Cria a Transação
export const createTransaction = async (userId: string, data: CreateTransactionInput) => {

    await ensureCategoryOwnership(userId, data.categoryId)

    try {
        return await prisma.transaction.create({
            data: {
                ...data,
                userId
            }
        });
    } catch (error) {
        handlePrismaError(error)
    }
}


// 2. Listar transações com filtros e paginação
export const listTransactions = async (userId: string, query: ListTransactionsQueryInput) => {
    const { page, limit, month, type, categoryId } = query;

    // No Prisma, campos 'undefined' no where são ignorados automaticamente
    const where: Prisma.TransactionWhereInput = {
        userId,
        type,
        categoryId,
    };

    // Filtro de mês ("AAAA-MM"): calcula do dia 01 deste mês até o dia 01 do próximo mês em UTC
    if (month) {
        const [yearStr, monthStr] = month.split('-')
        const year = Number(yearStr);
        const monthIndex = Number(monthStr) - 1 // Date.UTC usa meses de 0 (Jan) a 11 (Dez)

        // Mesmo quando monthIndex é 11 (Dezembro), Date.UTC(2026, 12, 1) avança automaticamente para Jan/2027
        const startDate = new Date(Date.UTC(year, monthIndex, 1))
        const nextMonthDate = new Date(Date.UTC(year, monthIndex + 1, 1));

        where.date = {
            gte: startDate,
            lt: nextMonthDate
        };
    }

    const skip = (page - 1) * limit;


    // Executa a busca paginada e a contagem total em paralelo no banco
    const [data, total] = await Promise.all([
        prisma.transaction.findMany({
            where,
            skip,
            take: limit,
            orderBy: [
                { date: 'desc' },
                { createdAt: 'desc' }, //Desempate para transações no mesmo dia
            ],
        }),
        prisma.transaction.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
        data,
        meta: {
            page,
            limit,
            total,
            totalPages
        },
    };
}


// 3. Buscar Transação por ID (Garantindo que pertence ao usuário)
export const getTransactionById = async (userId: string, id: string) => {
    const transaction = await prisma.transaction.findFirst({
        where: { userId, id }
    });

    // se a transação não for encontrada lança o erro personalizado
    if (!transaction) {
        throw new NotFoundError("Transação não encontrada")
    }

    return transaction;
}


// 4. Atualizar transação
export const updateTransaction = async (userId: string, id: string, data: UpdateTransactionInput) => {
    // Só valida a categoria no banco se o usuário estiver tentando trocar de categoria
    if (data.categoryId) {
        await ensureCategoryOwnership(userId, data.categoryId)
    }

    try {
        return await prisma.transaction.update({
            where: {
                id,
                userId,
            },
            data
        });
    } catch (error) {
        handlePrismaError(error)
    }
}


// 5. Deletar transação
export const deleteTransaction = async (userId: string, id: string) => {
    try {

        await prisma.transaction.delete({
            where: { id, userId }
        });

    } catch(error) {
        handlePrismaError(error)
    }
}