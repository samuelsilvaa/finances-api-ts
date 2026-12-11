// mapper de transação

import type { Transaction, TransactionType } from "../generated/prisma/client.js";

// Contrato explícito do formato que a API devolve para o cliente
export interface TransactionResponse {
    id: string;
    description: string;
    amount: string; // Ex: "19.90" (sempre com 2 casas decimais)
    type: TransactionType;
    date: string;  // Ex: "2026-12-07" (apenas AAAA-MM-DD)
    categoryId: string;
    createdAt: string;
    updatedAt: string;
}


//Converte o registro cru do Prisma (Transaction) para o formato padronizado da API.
export const toTransactionResponse = (transaction: Transaction): TransactionResponse => {
    return {

        id: transaction.id,
        description: transaction.description,
        // O Decimal do Prisma possui o método .toFixed(2), garantindo "19.90" em vez de "19.9"
        amount: transaction.amount.toFixed(2),
        type: transaction.type,
        // Como a coluna é @db.Date, o Prisma devolve meia noite UTC (ex: "2026-12-07T00:00:00.000Z")
        // Por estar em UTC, cortar os 10 primeiros caracteres com .slice(0, 10) nunca recua o dia por fuso horário
        date: transaction.date.toISOString().slice(0, 10),
        categoryId: transaction.categoryId,
        createdAt: transaction.createdAt.toISOString(),
        updatedAt: transaction.updatedAt.toISOString()

    };
}