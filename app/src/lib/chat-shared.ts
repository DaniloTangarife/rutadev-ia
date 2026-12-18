import { z } from "zod";

/** Reglas del chat compartidas por el navegador y el servidor. */
export const MAX_MESSAGES = 11;
export const MAX_CHARS = 1500;
export const DEFAULT_MODEL = "qwen/qwen3-coder:free";
export const FALLBACK_MODEL = "openrouter/free";

export const chatMessageSchema = z.strictObject({
  role: z.enum(["user", "assistant"]),
  content: z
    .string()
    .trim()
    .min(1, "Cada mensaje debe tener texto.")
    .max(MAX_CHARS, `Cada mensaje admite máximo ${MAX_CHARS} caracteres.`),
});

export const chatRequestSchema = z
  .strictObject({
    messages: z
      .array(chatMessageSchema)
      .min(1, "Envía al menos un mensaje.")
      .max(MAX_MESSAGES, `Se admiten máximo ${MAX_MESSAGES} mensajes.`),
  })
  .superRefine((value, ctx) => {
    const alternates = value.messages.every(
      (message, index) => message.role === (index % 2 === 0 ? "user" : "assistant"),
    );
    if (!alternates || value.messages.length % 2 === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Los mensajes deben alternar user/assistant, empezando y terminando en user.",
      });
    }
  });

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export type ChatSuccess = { answer: string; model: string };
export type ChatFailure = { error: string; code: string };

/**
 * Solo se aceptan modelos gratuitos de OpenRouter: ids terminados en ":free"
 * o el router "openrouter/free". Cualquier otro valor vuelve al modelo por defecto.
 */
export function resolveFreeModel(configured: string | undefined): string {
  const value = configured?.trim() ?? "";
  if (value === FALLBACK_MODEL) return value;
  if (/^[a-z0-9][a-z0-9._/-]*:free$/i.test(value)) return value;
  return DEFAULT_MODEL;
}
