import type { ChatMessage, ChatSuccess } from "./chat-shared";

const GENERIC_ERROR = "No pudimos obtener una respuesta. Inténtalo de nuevo en un momento.";

export class ChatRequestError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ChatRequestError";
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Llama al endpoint real del chat. No guarda nada en el navegador. */
export async function requestChat(
  messages: ChatMessage[],
  signal: AbortSignal,
): Promise<ChatSuccess> {
  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new ChatRequestError("No hay conexión con el servidor. Revisa tu red y reintenta.", 0);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.ok && isRecord(payload)) {
    const answer = payload["answer"];
    const model = payload["model"];
    if (typeof answer === "string" && answer.length > 0 && typeof model === "string") {
      return { answer, model };
    }
  }

  const serverMessage = isRecord(payload) ? payload["error"] : undefined;
  throw new ChatRequestError(
    typeof serverMessage === "string" && serverMessage.length > 0 ? serverMessage : GENERIC_ERROR,
    response.ok ? 502 : response.status,
  );
}
