import { prisma } from "../lib/prisma.js";
import { aiTransactionDraftSchema } from "../ai/transaction-draft.schema.js";
import { MAX_DESCRIPTION_LENGTH, MAX_DRAFT_TEXT_LENGTH } from "../ai/constants.js";
import { DEFAULT_TIMEZONE, formatTodayWithWeekday, getTodayInTimezone } from "../utils/date.utils.js";
import { generateStructured } from "../lib/llm.js";
import { buildTransactionDraftInstructions, buildTransactionDraftPrompt } from "../ai/prompts/transaction-draft.prompt.js";
import { sanitizeTagContent } from "../utils/prompt.utils.js";
import { AmountNotFoundError } from "../errors/AmountNotFoundError.js";
import { amountSchema, dateSchema } from "../schemas/transaction.schema.js";
import { Prisma, TransactionType } from "../generated/prisma/client.js";
import { InvalidInputError } from "../errors/InvalidInputError.js";


const DRAFT_EXTRACTION_TEMPERATURE = 0.1;

// interfaces:

interface TransactionDraftResponse {
    description: string;
    amount: string;
    type: TransactionType;
    date: string;
    categoryId: string | null;
    categoryName: string | null;
}

interface UserCategory {
    id: string;
    name: string;
}

interface ExtractTransactionDraftInput {
    text: string;
    categories: UserCategory[];
    todayIso?: string;
    model?: string;
}



// Normaliza nomes de categoria para comparação (sanitiza tags, remove acentos e padroniza caixa/espaços)
const normalizeCategoryName = (name: string): string => {
    return sanitizeTagContent(name)
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
};


// Resolve o nome devolvido pela IA contra as categorias do usuário, descartando colisões ambíguas
const resolveCategory = (modelName: string | null , userCategories: UserCategory[]): UserCategory | null => {
    
    if(!modelName) {
        return null;
    }

    const categoryMap = new Map<string, UserCategory | null>();

    for(const category of userCategories) {
        const key = normalizeCategoryName(category.name)

        // Se a chave já existe, duas categorias diferentes colidiram na normalização -> marca como ambígua (null)
        if(categoryMap.has(key)) {
            categoryMap.set(key, null);
        } else {
            categoryMap.set(key, { id: category.id, name: category.name });
        }
    }

    return categoryMap.get(normalizeCategoryName(modelName)) ?? null;


}


// Valida e formata o valor monetário extraído pela IA usando as mesmas regras de criação de transação
const resolveAmount = (rawAmount: string | null): string => {
    if(!rawAmount) {
        throw new AmountNotFoundError();
    }

    const parsed = amountSchema.safeParse(rawAmount)

    if(!parsed.success) {
        console.warn('invalid amount extracted by AI:', {
            codes: parsed.error.issues.map((issue) => issue.code),
        });

        throw new AmountNotFoundError();
    }

    return new Prisma.Decimal(parsed.data).toFixed(2);
}

// Valida a data extraída pela IA usando as regras do domínio, mantendo o formato texto AAAA-MM-DD
// ou assumindo todayIso caso a frase não informe data ou o modelo devolva uma data inválida
const resolveDate = (rawDate: string | null, todayIso: string): string => {
    if(!rawDate) {
        return todayIso
    }

    const parsed = dateSchema.safeParse(rawDate)

    if(!parsed.success) {
        return todayIso
    }

    // Devolve a string AAAA-MM-DD validada (descartando o objeto Date gerado pelo .transform do dateSchema)
    return rawDate
}


// Garante uma descrição não vazia (usando o texto original como fallback) e dentro do limite do banco
const resolveDescription = (rawDescription: string, originalText: string): string => {
    const cleaned = rawDescription.trim() || originalText.trim();

    return cleaned.slice(0, MAX_DESCRIPTION_LENGTH)
}


export const extractTransactionDraft = async ({
    text,
    categories,
    todayIso: providedTodayIso,
    model }
    : ExtractTransactionDraftInput): Promise<TransactionDraftResponse> => {
    

    // Barreira de segurança antes de chamar a IA
    const trimmedText = text.trim();

    if(!trimmedText || trimmedText.length > MAX_DRAFT_TEXT_LENGTH) {
        throw new InvalidInputError(`O texto deve ter entre 1 e ${MAX_DRAFT_TEXT_LENGTH} caracteres.`);
    }


    const now = new Date();
    const todayIso = providedTodayIso ?? getTodayInTimezone(DEFAULT_TIMEZONE, now);
    const today = formatTodayWithWeekday(DEFAULT_TIMEZONE, new Date(`${todayIso}T12:00:00Z`));


    const categoryNames = categories.map((category) => category.name)

   
    // Chama o modelo com schema estruturado, instruções fixas, prompt delimitado e temperatura baixa
    const draft = await generateStructured({
        instructions: buildTransactionDraftInstructions(),
        prompt: buildTransactionDraftPrompt({
            today,
            categories: categoryNames,
            text: trimmedText,
        }),
        schema: aiTransactionDraftSchema,
        temperature: DRAFT_EXTRACTION_TEMPERATURE,
        model,
    });

    const amount = resolveAmount(draft.amount)
    const category = resolveCategory(draft.category, categories)

    return {
        description: resolveDescription(draft.description, trimmedText),
        amount,
        type: draft.type,
        date: resolveDate(draft.date, todayIso),
        categoryId: category?.id ?? null,
        categoryName: category?.name ?? null
    }

};

export const createTransactionDraft = async (userId: string, text: string): Promise<TransactionDraftResponse> => {
    
    // Busca apenas os nomes das categorias pertencentes ao usuário
    const userCategories = await prisma.category.findMany({
        where: { userId },
        select: { id: true, name: true },
    });

    return extractTransactionDraft({
        text,
        categories: userCategories,
    });

}