import { env } from "../config/env.js";
import { GoogleGenAI, ApiError, ThinkingLevel } from "@google/genai";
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


// Identifica falhas de rede ou estouro de timeout (AbortError confirmado em teste real)
const isTimeoutOrNetworkError = (error: unknown): boolean => {
    if(!(error instanceof Error)) {
        return false
    }

    if(error.name === 'AbortError') {
        return true
    }

    const message = error.message.toLowerCase();
    return message.includes('fetch failed') || message.includes('network')

}



 // Converte erros do SDK/rede para erros de domínio sem expor API key ou prompt nos logs
const translateAiError = (error: unknown, model: string): never => {
    if(error instanceof ApiError) {
        if(error.status === 429) {
            throw new AiRateLimitedError()
        }

        console.error('Gemini API error', {
            status: error.status,
            model,
            message: error.message
        });

        throw new AiUnavailableError();
    }

    if(isTimeoutOrNetworkError(error)) {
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



export const generateText = async ({ instructions, prompt, temperature = DEFAULT_TEMPERATURE}: GenerateTextParams): Promise<string> => {
    const { client, model } = requireClient()

    let text: string | undefined

    try {
        const response = await client.models.generateContent({

            model, // modelo da IA
            contents: prompt,
            config: {
                systemInstruction: instructions,
                temperature,
                maxOutputTokens: MAX_OUTPUT_TOKENS,
                httpOptions: { timeout: REQUEST_TIMEOUT_MS },
                // Reduz tokens de raciocínio para evitar estourar MAX_OUTPUT_TOKENS em extrações simples (ajustar para LOW se trocar para gemini-4-hydrogen)
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL }
            },

        });

        text = response.text?.trim()

    } catch (err) {
        translateAiError(err, model)
    }
    // O SDK pode retornar text vazio/undefined (ex: bloqueio de segurança ou estouro de tokens)
    if(!text) {
        throw new AiInvalidResponseError();
    }

    return text

}    