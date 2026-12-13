import { Prisma, TransactionType } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { getMonthDateRange } from "../utils/date.utils.js"


export interface CategoryExpenseSummary {
    categoryId: string;
    categoryName: string;
    total: string; // "450.00"
}


export interface MonthlySummaryResponse {
    month: string;
    totals: {
        income: string;
        expense: string;
        balance: string; //pode ser negativo, ex: "-200.00"
    };
    expensesByCategory: CategoryExpenseSummary[];
}


export const getMonthlySummary = async (userId: string, month: string): Promise<MonthlySummaryResponse> => {
    // reutiliza a função de date.ultils para converter uma string "AAAA-MM" no intervalo UTC
    const { startDate, nextMonthDate } = getMonthDateRange(month)

    const baseWhere: Prisma.TransactionWhereInput = {
        userId,
        date: {
            gte: startDate, // >= (Greater Than or Equal) Maior ou igual a startDate
            lt: nextMonthDate, // < (Less Than) menor que nextMonthDate
        }
    };


    // Executa os dois agrupamentos em paralelo no banco
    const [totalsByTypes, expensesGroupedByCategory] = await Promise.all([
        //Consulta A: A soma total por tipo (INCOME vs EXPENSE)
        prisma.transaction.groupBy({
            by: ['type'],
            where: baseWhere,
            _sum: {
                amount: true,
            }
        }),

        //Consulta B: A soma de despesas por categoria, ordenada do maior para o menor
        prisma.transaction.groupBy({
            by: ['categoryId'],
            where: {
                ...baseWhere,
                type: TransactionType.EXPENSE,
            },
            _sum: {
                amount: true
            },
            orderBy: {
                _sum: {
                    amount: 'desc' // ordena pelo valor agregado da soma 
                },
            },
        })
    ]);


    // Extrai receitas e despesas com fallback para Decimal(0) caso não haja registros no mês
    const incomeRow = totalsByTypes.find((item) => item.type === TransactionType.INCOME);
    const expenseRow = totalsByTypes.find((item) => item.type === TransactionType.EXPENSE);

    const totalIncome = incomeRow?._sum.amount ?? new Prisma.Decimal(0);
    const totalExpense = expenseRow?._sum.amount ?? new Prisma.Decimal(0);

    //calcula o saldo usando o método .minus() do Decimal sem a perda dos centavos. (o .minus() evita perda de centavos)
    const balance = totalIncome.minus(totalExpense);

    // busca os nomes das categorias envolvida das despesas
    const categoryIds = expensesGroupedByCategory.map((item) => item.categoryId);


    const categories = categoryIds.length > 0 ? await prisma.category.findMany({
        where: {
            id: { in: categoryIds },
            userId,
        },
        select: {
            id: true,
            name: true,
        }
    })
        : [];

    //cria um map para cruzamento rápido O(1) mantendo a ordenação do groupBy
    const categoryNameMap = new Map(categories.map((cat) => [cat.id, cat.name]));

    const expensesByCategory: CategoryExpenseSummary[] = expensesGroupedByCategory.map((item) => {
        const amount = item._sum.amount ?? new Prisma.Decimal(0);

        return {
            categoryId: item.categoryId,
            categoryName: categoryNameMap.get(item.categoryId) ?? 'Categoria desconhecida',
            total: amount.toFixed(2),
        };
    });

    //Retorna tudo formatado com 2 casas decimais
    return {
        month,
        totals: {
            income: totalIncome.toFixed(2),
            expense: totalExpense.toFixed(2),
            balance: balance.toFixed(2)
        },
        expensesByCategory,
    };
}   