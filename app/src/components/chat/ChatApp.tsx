import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { BookOpen, Bug, Dumbbell, Plus, RotateCcw, SendHorizontal, TriangleAlert } from "lucide-react";

import { requestChat } from "@/lib/chat-client";
import { MAX_CHARS, MAX_MESSAGES } from "@/lib/chat-shared";
import { MessageContent } from "./MessageContent";

type UiMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
  model: string | null;
};

const AI_NOTICE =
  "Estás usando IA. Las respuestas pueden contener errores; verifica con fuentes oficiales. No compartas datos personales ni contraseñas. Los mensajes son enviados a OpenRouter y al proveedor del modelo.";

const STARTERS = [
  {
    kind: "Concepto",
    icon: BookOpen,
    prompt: "Explícame qué es una función recursiva con un ejemplo sencillo en JavaScript.",
  },
  {
    kind: "Depurar",
    icon: Bug,
    prompt: "Mi bucle for en Python no se detiene. ¿Cómo encuentro el error paso a paso?",
  },
  {
    kind: "Practicar",
    icon: Dumbbell,
    prompt: "Propónme un ejercicio corto para practicar arreglos en JavaScript y luego corrígeme.",
  },
] as const;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function ChatApp() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastModel, setLastModel] = useState<string | null>(null);

  const pendingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const nextId = useRef(1);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages, pending, error]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const trimmed = input.trim();
  const tooLong = trimmed.length > MAX_CHARS;
  const canSend = trimmed.length > 0 && !tooLong && !pending;

  /** Envía un historial que termina en un mensaje del usuario. */
  function submit(history: UiMessage[]) {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;
    const payload = history
      .slice(-MAX_MESSAGES)
      .map(({ role, content }) => ({ role, content }));

    requestChat(payload, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setMessages((current) => [
          ...current,
          { id: nextId.current++, role: "assistant", content: result.answer, model: result.model },
        ]);
        setLastModel(result.model);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          cause instanceof Error && cause.message
            ? cause.message
            : "No pudimos obtener una respuesta. Inténtalo de nuevo.",
        );
      })
      .finally(() => {
        if (abortRef.current !== controller) return;
        abortRef.current = null;
        pendingRef.current = false;
        setPending(false);
      });
  }

  function sendText(raw: string) {
    const text = raw.trim();
    if (!text || text.length > MAX_CHARS || pendingRef.current) return;
    // Si el último envío falló, la nueva pregunta lo reemplaza para mantener la alternancia.
    const base = error ? messages.slice(0, -1) : messages;
    const history: UiMessage[] = [
      ...base,
      { id: nextId.current++, role: "user", content: text, model: null },
    ];
    setMessages(history);
    setInput("");
    submit(history);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendText(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendText(input);
    }
  }

  function newConversation() {
    abortRef.current?.abort();
    abortRef.current = null;
    pendingRef.current = false;
    setPending(false);
    setMessages([]);
    setError(null);
    setInput("");
    textareaRef.current?.focus();
  }

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground md:flex-row">
      <a
        href="#mensaje"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:outline-2 focus:outline-ring"
      >
        Saltar al cuadro de mensaje
      </a>

      <aside
        aria-label="Navegación de RutaDev"
        className="flex shrink-0 items-center justify-between gap-3 bg-sidebar px-4 py-3 text-sidebar-foreground md:w-72 md:flex-col md:items-stretch md:justify-start md:gap-6 md:p-6"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand font-mono text-sm font-bold text-brand-foreground"
          >
            {"</>"}
          </span>
          <div className="min-w-0">
            <p className="truncate text-lg leading-tight font-semibold tracking-tight">RutaDev</p>
            <p className="hidden text-xs text-sidebar-foreground/75 md:block">
              Tutor de programación en español
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={newConversation}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-sidebar-primary px-3 py-2 text-sm font-semibold text-sidebar-primary-foreground transition-colors hover:bg-sidebar-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring md:px-4 md:py-2.5"
        >
          <Plus aria-hidden="true" className="size-4" />
          Nueva conversación
        </button>

        <div className="hidden text-sm text-sidebar-foreground/85 md:block">
          <h2 className="mb-2 text-xs font-semibold tracking-wider text-sidebar-foreground/60 uppercase">
            Cómo preguntar mejor
          </h2>
          <ul className="space-y-2 border-t border-sidebar-border pt-3">
            <li>Indica el lenguaje y lo que ya intentaste.</li>
            <li>Pega el fragmento de código y el error exacto.</li>
            <li>Pide un ejercicio y resuélvelo antes de ver la solución.</li>
          </ul>
        </div>

        <p className="mt-auto hidden text-xs text-sidebar-foreground/65 md:block">
          Tu conversación vive solo en esta pestaña y no se guarda.
        </p>
      </aside>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 md:px-8 md:py-4">
          <h1 className="truncate text-lg font-semibold tracking-tight md:text-xl">
            Asistente de aprendizaje
          </h1>
          {lastModel ? (
            <p className="max-w-[50%] truncate rounded-full border border-border bg-secondary px-3 py-1 font-mono text-xs text-secondary-foreground">
              <span className="sr-only">Modelo en uso: </span>
              {lastModel}
            </p>
          ) : null}
        </header>

        <p
          role="note"
          aria-label="Aviso sobre el uso de IA"
          className="flex gap-2 border-b border-notice-border bg-notice px-4 py-2 text-xs leading-snug text-notice-foreground md:px-8 md:text-sm"
        >
          <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{AI_NOTICE}</span>
        </p>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
            {messages.length === 0 ? (
              <section aria-labelledby="inicio-titulo" className="py-2 md:py-8">
                <h2 id="inicio-titulo" className="text-2xl font-semibold tracking-tight md:text-3xl">
                  ¿Qué vamos a aprender hoy?
                </h2>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground md:text-base">
                  Elige una idea para empezar o escribe tu propia pregunta abajo.
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                  {STARTERS.map(({ kind, icon: Icon, prompt }) => (
                    <li key={kind}>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => sendText(prompt)}
                        className={`flex h-full w-full flex-col gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}
                      >
                        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-primary uppercase">
                          <span className="grid size-7 place-items-center rounded-md bg-brand text-brand-foreground">
                            <Icon aria-hidden="true" className="size-4" />
                          </span>
                          {kind}
                        </span>
                        <span className="text-sm leading-relaxed">{prompt}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label="Conversación"
              className="flex flex-col gap-4"
            >
              {messages.map((message) =>
                message.role === "user" ? (
                  <article
                    key={message.id}
                    aria-label="Tu mensaje"
                    className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground md:text-base"
                  >
                    <p className="mb-1 text-xs font-semibold text-primary-foreground/70">Tú</p>
                    <p className="wrap-break-word whitespace-pre-wrap">{message.content}</p>
                  </article>
                ) : (
                  <article
                    key={message.id}
                    aria-label="Respuesta de RutaDev"
                    className="mr-auto w-full max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm leading-relaxed md:text-base"
                  >
                    <p className="mb-1 flex items-center gap-2 text-xs font-semibold text-primary">
                      <span
                        aria-hidden="true"
                        className="grid size-5 place-items-center rounded bg-brand font-mono text-[9px] font-bold text-brand-foreground"
                      >
                        {"</>"}
                      </span>
                      RutaDev · IA
                    </p>
                    <MessageContent text={message.content} />
                    {message.model ? (
                      <p className="mt-2 truncate font-mono text-[11px] text-muted-foreground">
                        Modelo: {message.model}
                      </p>
                    ) : null}
                  </article>
                ),
              )}
            </div>

            <div role="status" aria-live="polite">
              {pending ? (
                <p className="mr-auto inline-flex items-center gap-3 rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
                  <span aria-hidden="true" className="flex gap-1">
                    <span className="size-2 rounded-full bg-primary motion-safe:animate-bounce" />
                    <span className="size-2 rounded-full bg-primary motion-safe:animate-bounce [animation-delay:150ms]" />
                    <span className="size-2 rounded-full bg-primary motion-safe:animate-bounce [animation-delay:300ms]" />
                  </span>
                  RutaDev está preparando la respuesta…
                </p>
              ) : null}
            </div>

            {error ? (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-card p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-destructive">
                  <span className="font-semibold">No se pudo responder. </span>
                  {error} Puedes reintentar o escribir otra pregunta.
                </p>
                <button
                  type="button"
                  onClick={() => submit(messages)}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-input bg-card px-3 py-2 text-sm font-semibold hover:bg-secondary ${focusRing}`}
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Reintentar
                </button>
              </div>
            ) : null}

            <div ref={endRef} />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          aria-label="Enviar mensaje"
          className="border-t border-border bg-card px-4 py-3 md:px-8 md:py-4"
        >
          <div className="mx-auto w-full max-w-3xl">
            <label htmlFor="mensaje" className="mb-1.5 block text-sm font-medium">
              Tu pregunta
            </label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <textarea
                id="mensaje"
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={2}
                placeholder="Escribe tu duda de programación…"
                aria-describedby="mensaje-ayuda"
                aria-invalid={tooLong}
                className={`max-h-40 min-h-14 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-base placeholder:text-muted-foreground ${focusRing}`}
              />
              <button
                type="submit"
                disabled={!canSend}
                className={`inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
              >
                <SendHorizontal aria-hidden="true" className="size-4" />
                {pending ? "Enviando…" : "Enviar"}
              </button>
            </div>
            <p
              id="mensaje-ayuda"
              className={`mt-1.5 flex justify-between gap-3 text-xs ${tooLong ? "font-semibold text-destructive" : "text-muted-foreground"}`}
            >
              <span>Enter envía · Shift + Enter agrega una línea</span>
              <span>
                {trimmed.length}/{MAX_CHARS}
                {tooLong ? " · demasiado largo" : ""}
              </span>
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
