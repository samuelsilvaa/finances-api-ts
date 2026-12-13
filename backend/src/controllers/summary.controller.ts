import type { Request, Response } from "express";
import { getAuthenticatedUserId } from "../utils/get-authenticated-user-id.js";
import { summaryQuerySchema } from "../schemas/summary.schema.js";
import { getMonthlySummary } from "../services/summary.service.js";

// GET /summary
export const getMonthlySummaryController = async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req)
    const { month } = summaryQuerySchema.parse(req.query)

    const summary = await getMonthlySummary(userId, month)

    return res.status(200).json(summary)
}