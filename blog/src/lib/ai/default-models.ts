/**
 * Ayar boşken kullanılan modeller. Gemini için sabit sürüm yerine Google'ın
 * "latest" takma adı seçildi: sabit sürüm kapatılınca özellik sessizce duruyordu.
 */
export const DEFAULT_AI_MODELS = {
  gemini: 'gemini-flash-latest',
  groq: 'openai/gpt-oss-120b',
  ollama: 'llama3.2',
} as const;
