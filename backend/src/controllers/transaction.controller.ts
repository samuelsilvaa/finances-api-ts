import type { Request, Response } from "express";
import { getAuthenticatedUserId } from "../utils/get-authenticated-user-id.js"
import { createTransaction, deleteTransaction, getTransactionById, listTransactions, updateTransaction } from "../services/transaction.service.js";
import { createTransactionSchema, listTransactionsQuerySchema, updateTransactionSchema } from "../schemas/transaction.schema.js";
import { idParamSchema } from "../schemas/common.schema.js";

// 1. Criar transação (POST /transactions)
export const createTransactionController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    //validação
    const data = createTransactionSchema.parse(req.body)
    // cria a transação
    const transaction = await createTransaction(userId, data)

    return res.status(201).json(transaction)

}

// 2. Listar transações com filtros e paginação (GET /transactions)
export const listTransactionsController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const query = listTransactionsQuerySchema.parse(req.query);

    const result = await listTransactions(userId, query)

    return res.status(200).json(result)

}


// 3. Buscar transação por ID (GET /transactions/:id)
export const getTransactionByIdController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const { id } = idParamSchema.parse(req.params);

    const transaction = await getTransactionById(userId, id);

    return res.status(200).json(transaction)
}


// 4. Atualizar transação parcialmente (PATCH /transactions/:id)
export const updateTransactionController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const { id } = idParamSchema.parse(req.params)
    const data = updateTransactionSchema.parse(req.body)

    const transaction = await updateTransaction(userId, id, data);

    return res.status(200).json(transaction)
}


// 5. Deletar transação (DELETE /transactions/:id)
export const deleteTransactionController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    // id da URL
    const { id } = idParamSchema.parse(req.params);

    await deleteTransaction(userId, id)

    return res.status(204).send()

}