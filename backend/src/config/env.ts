import "dotenv/config"
import * as z from "zod";

// valida as variaveis de ambiente
const envSchema = z.object({
    // Aceita URLs válidas no formato postgres:// ou postgresql://
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    
    JWT_SECRET: z
        .string()
        .min(32, 'JWT_SECRET deve ter no mínimo 32 caracteres'),

    // Converte para número, exige inteiro
    PORT: z.coerce.number().int().positive().max(65535).default(3000)
});

// Usa safeParse para não lançar exceção não tratada
const parsedEnv = envSchema.safeParse(process.env);

// Se falhar, formata o erro de forma legível e derruba o processo
if(!parsedEnv.success) {
    console.error('Erro na validação das variáveis de ambiente:\n')
    console.error(z.prettifyError(parsedEnv.error))
     process.exit(1);
}


//Exporta apenas os dados validados e tipados
export const env = parsedEnv.data