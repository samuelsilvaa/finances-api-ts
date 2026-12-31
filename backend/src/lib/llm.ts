import { env } from "../config/env.js";
import { GoogleGenAI, ApiError, ThinkingLevel, FinishReason, type GenerateContentConfig, type ThinkingConfig } from "@google/genai";
import * as z from "zod";
import { AiNotConfiguredError } from "../errors/AiNotConfiguredError.js";
import { AiInvalidResponseError } from "../errors/AiInvalidResponseError.js";
import { AiRateLimitedError } from "../errors/AiRateLimitedError.js";
import { AiUnavailableError } from "../errors/AiUnavailableError.js";

// Mantido como undefined quando a chave não está configurada para permitir subir a API sem IA
const geminiClient: GoogleGenAI | undefined = env.GEMINI_API_KEY
    ? new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
    : undefined;


// Garante fail-fast e type narrowing antes de qualquer chamada ao SDK
export const requireClient = () => {
    const model = env.GEMINI_MODEL

    if (!geminiClient || !model) {
        throw new AiNotConfiguredError();
    }

    return {
        client: geminiClient,
        model
    };
}


const DEFAULT_TEMPERATURE = 0.2;
const MAX_OUTPUT_TOKENS = 1024;
const REQUEST_TIMEOUT_MS = 10000;


interface GenerateTextParams {
    instructions: string;
    prompt: string;
    temperature?: number;
}

interface CallModelParams {
    instructions: string;
    prompt: string;
    temperature?: number;
    extraConfig?: Pick<
        GenerateContentConfig,
        "responseMimeType" | "responseSchema" | "responseJsonSchema"
    >;
    model?: string
}


// Identifica falhas de rede ou estouro de timeout (AbortError confirmado em teste real)
const isTimeoutOrNetworkError = (error: unknown): boolean => {
    if (!(error instanceof Error)) {
        return false
    }

    if (error.name === 'AbortError') {
        return true
    }

    const message = error.message.toLowerCase();
    return message.includes('fetch failed') || message.includes('network')

}

// helper para thinking
const resolveThinkingConfig = (model: string): ThinkingConfig => {
    const normalized = model.toLowerCase()

    // para a família Gemini 2.5 que usa thinkingBudget em vez de thinkingLevel
    if(normalized.includes('gemini-2.5')) {
        return { thinkingBudget: normalized.includes('pro') ? 128 : 0 };
    }

    // Para modelos que não aceitam MINIMAL (ex: Pro, 3.8 Flash) usam LOW
    if(
        normalized.includes('pro') ||
        normalized.includes('3.8') ||
        normalized.includes('carbon') ||
        normalized.includes('argon') ||
        normalized.includes('neon') ||
        normalized.includes('hydrogen')
    ) {
        return { thinkingLevel: ThinkingLevel.LOW };
    }

    // Padrão para Gemini 3.5, etc.
    return { thinkingLevel: ThinkingLevel.MINIMAL };
}


// Centraliza chamada ao SDK, tradução de erros e validação de texto não vazio
const callModel = async ({ instructions, prompt, temperature = DEFAULT_TEMPERATURE, extraConfig, model: overrideModel}: CallModelParams): Promise<string> => {

    const { client, model: defaultModel } = requireClient();
    const model = overrideModel ?? defaultModel;
    const thinkingConfig = resolveThinkingConfig(model)

    let text: string | undefined
    let finishReason: FinishReason | undefined

    try {
        const response = await client.models.generateContent({
            model,
            contents: prompt,
            config: {
                systemInstruction: instructions,
                temperature,
                maxOutputTokens: MAX_OUTPUT_TOKENS,
                httpOptions: { timeout: REQUEST_TIMEOUT_MS },
                thinkingConfig,
                ...extraConfig,
            },
        });

        finishReason = response.candidates?.[0]?.finishReason;
        text = response.text?.trim()
    } catch (err) {
        translateAiError(err, model)
    }

    // Garante que respostas cortadas no meio (ex: JSON incompleto) não passem adiante
    if (finishReason === FinishReason.MAX_TOKENS) {
        console.error("Gemini response truncated:", {
            finishReason,
            model,
        });
        throw new AiInvalidResponseError();
    }

    if (!text) {
        throw new AiInvalidResponseError()
    }

    return text

}



// Converte erros do SDK/rede para erros de domínio sem expor API key ou prompt nos logs
const translateAiError = (error: unknown, model: string): never => {
    if (error instanceof ApiError) {
        if (error.status === 429) {
            throw new AiRateLimitedError()
        }

        console.error('Gemini API error', {
            status: error.status,
            model,
            message: error.message
        });

        throw new AiUnavailableError();
    }

    if (isTimeoutOrNetworkError(error)) {
        console.error('Gemini network/timeout error:', {
            name: error instanceof Error ? error.name : 'UnknownError',
            model,
            message: error instanceof Error ? error.message : String(error),
        });

        throw new AiUnavailableError()
    }

    // Relança erros inesperados (ex: bugs internos) sem mascarar como falha da IA
    throw error;

}



export const generateText = async ({ instructions, prompt, temperature }: GenerateTextParams): Promise<string> => {

    return callModel({ instructions, prompt, temperature });

}



export interface GenerateStructuredParams<T extends z.ZodType> {
    instructions: string;
    prompt: string;
    schema: T,
    temperature?: number;
    model?: string;
}



export const generateStructured = async <T extends z.ZodType>({ instructions, prompt, schema, temperature, model }: GenerateStructuredParams<T>): Promise<z.infer<T>> => {
    // Converte o schema Zod para JSON Schema e remove $schema para evitar erro 400 na API
    const { $schema: _, ...jsonSchema } = z.toJSONSchema(schema)

    const rawText = await callModel({
        model,
        instructions,
        prompt,
        temperature,
        extraConfig: {
            responseMimeType: 'application/json',
            responseJsonSchema: jsonSchema,
        }
    });


    // 1. Parse do JSON bruto
    let parsedJson: unknown;
    try {
        parsedJson = JSON.parse(rawText);
    } catch (err) {
        console.error('Gemini invalid JSON syntax:', {
            errorType: err instanceof Error ? err.name : 'JsonParseError',
            model
        });

        throw new AiInvalidResponseError();
    }


    // 2. Validação estrutural com Zod (loga apenas os caminhos/códigos, nunca o conteúdo)
    const validation = schema.safeParse(parsedJson);

    if(!validation.success) {
        console.error('Gemini structured output schema mismatch:', {
            issues: validation.error.issues.map((issue) => ({
                path: issue.path.map(String).join("."),
                code: issue.code,
            })),
        });

        throw new AiInvalidResponseError();
    }

    return validation.data;
}