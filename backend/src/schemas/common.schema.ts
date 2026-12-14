import * as z from "zod";


// schema do ID vindo dos parâmetros da URL
export const idParamSchema = z.object({
    id: z.uuid()
});

// Valida o formato AAAA-MM aceitando apenas meses de 0 a 12
export const monthSchema = z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Formato de mês inválido. Use AAAA-MM (ex: 2026-12)')


// campos genéricos de paginação

export const paginationQuerySchema = z.object({
    page: z  // Query strings sempre chegam como texto; z.coerce converte para número antes de validar
        .coerce
        .number()
        .int()
        .min(1)
        .default(1),  // Se não for enviado na URL, assume página 1

    limit: z
        .coerce
        .number()
        .int()
        .min(1)
        .max(100) // Protege o banco contra consultas gigantes
        .default(20)  // Se não for enviado na URL, retorna 20 itens por padrão

})

export type PaginationQuery = z.infer<typeof paginationQuerySchema>