import * as z from "zod";
import { TransactionType } from "../generated/prisma/enums.js";

export const MAX_DESCRIPTION_LENGTH = 255;
export const MAX_DRAFT_TEXT_LENGTH = 500; // Exportada para reutilizar no schema Zod da rota

// Contrato de saída do modelo: usa apenas tipos puros (sem .transform ou .refine)
// para ser compatível com z.toJSONSchema(), enquanto os .describe() guiam o preenchimento
export const aiTransactionDraftSchema = z.object({
    description: z
        .string()
        .describe('Descrição curta e objetiva da transação, sem incluir valor ou data.'),
    
    amount: z
        .string()
        .nullable()
        .describe('Decimal com ponto e até 2 casas (ex: "45.90"). Retorne null se a frase não tiver valor.'),
    
    type: z
        .enum(TransactionType)
        .describe('Despesa, a menos que a frase indique claramente receita'),
    
    date: z
        .string()
        .nullable()
        .describe('Data em que a transação aconteceu, no formato AAAA-MM-DD. Se a frase usar uma data relativa (como "ontem" ou "sexta"), calcule a partir da data de hoje informada no pedido. Retorne null se a frase não citar nenhuma data.'),
    
    category: z
        .string()
        .nullable()
        .describe('Nome exato da categoria da lista fornecida, apenas se houver correspondência clara; caso contrário, null.')

})


export type AiTransactionDraft = z.infer<typeof aiTransactionDraftSchema>