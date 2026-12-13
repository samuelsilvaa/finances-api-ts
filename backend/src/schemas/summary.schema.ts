import * as z from "zod";
import { monthSchema } from "./common.schema.js";

// reutiliza o monthSchema
export const summaryQuerySchema = z.object({
    month: monthSchema
})


export type SummaryQuery = z.infer<typeof summaryQuerySchema>