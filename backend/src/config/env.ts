import "dotenv/config"
import * as z from "zod";


// Converte string vazia ("") ou apenas espaços em undefined (IA opcional)
const optionalEnvString = z
    .string()
    .optional()
    .transform((val) => {
        const trimmed = val?.trim();
        return trimmed === "" ? undefined : trimmed
    });


// valida as variaveis de ambiente
const envSchema = z.object({
    // Aceita URLs válidas no formato postgres:// ou postgresql://
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    
    JWT_SECRET: z
        .string()
        .min(32, 'JWT_SECRET deve ter no mínimo 32 caracteres'),

    // Converte para número, exige inteiro
    PORT: z.coerce.number().int().positive().max(65535).default(3000),

    //variáveis opcionais da IA 
    GEMINI_API_KEY: optionalEnvString,
    GEMINI_MODEL: optionalEnvString,
})
.superRefine((data, ctx) => {
    const hasKey = Boolean(data.GEMINI_API_KEY);
    const hasModel = Boolean(data.GEMINI_MODEL);

    // 1. chave sem modelo
    if(hasKey && !hasModel) {
        ctx.addIssue({
            code: 'custom',
            path: ["GEMINI_MODEL"],
            message: "GEMINI_MODEL é obrigatório quando GEMINI_API_KEY está configurada",
        })
    }

    // 2. Modelo sem chave
    if(!hasKey && hasModel) {
        ctx.addIssue({
            code: 'custom',
            path: ['GEMINI_API_KEY'],
            message: "GEMINI_API_KEY é obrigatória quando GEMINI_MODEL está configurado"
        })
    }
})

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