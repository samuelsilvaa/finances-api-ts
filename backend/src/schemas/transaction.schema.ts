import * as z from "zod";
import { TransactionType } from "../generated/prisma/enums.js";
import { monthSchema, paginationQuerySchema } from "./common.schema.js";

// Schema para criação de uma nova transação (POST)
export const createTransactionSchema = z.object({
    description: z
        .string()
        .trim()
        .min(1)
        .max(255),

    amount: z // Até 10 dígitos inteiros, ponto opcional com até 2 casas, e maior que zero
        .string()
        .regex(/^\d{1,10}(\.\d{1,2})?$/)
        .refine((val) => Number(val) > 0),

    type: z
        .enum(TransactionType), // Aceita direto o enum gerado pelo Prisma("INCOME", "EXPENSE")

    date: z // Valida formato YYYY-MM-DD (Zod 4) e converte para Date UTC
        .iso.date('Data inválida. Use o formato AAAA-MM-DD')
        .transform((val) => new Date(val)),

    categoryId: z.uuid()
})


export const updateTransactionSchema = createTransactionSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, 'Informe ao menos um campo para atualização')


// Schema para filtros e paginação da listagem (GET)
// .extend() herda 'page' e 'limit' do common.schema e adiciona os filtros de transação

export const listTransactionsQuerySchema = paginationQuerySchema.extend({
    // monthSchema reutilizavel do commom.schema
    month: monthSchema.optional(),

    type: z.enum(TransactionType).optional(),

    categoryId: z.uuid().optional()
});

// reutiliza o monthSchema
const summaryQuerySchema = z.object({
    month: monthSchema
})


// Tipos inferidos da saída do Zod (já com 'date' convertido para Date) para usar no Service
export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>
export type ListTransactionsQueryInput = z.infer<typeof listTransactionsQuerySchema>
export type SummaryQuery = z.infer<typeof summaryQuerySchema>
