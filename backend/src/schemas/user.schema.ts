
import * as z from "zod";
// schema para criar users
export const createUserSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2)
        .max(50),
    email: z
        .string()
        .trim()
        .toLowerCase()
        .max(254)
        .pipe(z.email()),
    password: z
        .string()
        .min(8)
        .max(70)

})

// schema de login
export const loginUserSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email()),
    password: z
        .string()
        .min(1)
        .max(70)
})


export type CreateUserInput = z.infer<typeof createUserSchema>
export type LoginInput = z.infer<typeof loginUserSchema>