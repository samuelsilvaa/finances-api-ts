import * as z from "zod";
import { MAX_DRAFT_TEXT_LENGTH } from "../ai/constants.js";

// Schema da entrada de texto da IA
export const draftTransactionRequestSchema = z.object({
    text: z
        .string()
        .trim()
        .min(1, 'O texto não pode estar vazio')
        .max(MAX_DRAFT_TEXT_LENGTH, `O texto deve ter no máximo ${MAX_DRAFT_TEXT_LENGTH} caracteres`)
});


export type DraftTransactionRequest = z.infer<typeof draftTransactionRequestSchema>