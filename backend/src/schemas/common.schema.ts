import * as z from "zod";


// schema do ID vindo dos parâmetros da URL
export const idParamSchema = z.object({
    id: z.uuid()
});