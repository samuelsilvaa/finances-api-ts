import type { Request, Response } from "express"
import { getAuthenticatedUserId } from "../utils/get-authenticated-user-id.js"
import { draftTransactionRequestSchema } from "../schemas/ai.schema.js"
import { createTransactionDraft } from "../services/transaction-draft.service.js"

export const createTransactionDraftController = async (req: Request, res: Response)=> {
    const userId = getAuthenticatedUserId(req)
    const { text } = draftTransactionRequestSchema.parse(req.body)

    const transactionDraft = await createTransactionDraft(userId, text)

    return res.status(200).json(transactionDraft)
}