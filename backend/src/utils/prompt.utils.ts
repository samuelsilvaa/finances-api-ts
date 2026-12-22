// Remove '<' e '>' para evitar quebra de tags delimitadoras em prompts (ex: </frase>),
// substituindo por espaço para não colar palavras vizinhas e normalizando espaços extras
export const sanitizeTagContent = (value: string): string => {
  return value.replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim();
};
