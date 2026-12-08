import * as z from "zod";


//Schema de criação(req.body no POST)
export const createCategorySchema = z.object({
    name: z
        .string()
        .trim()
        .min(2)
        .max(50)
})


// Schema para alteração de categoria
export const updateCategorySchema = createCategorySchema


// Exportando os tipos automaticamente para usar nos Services e Controllers
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;