# RutaDev

Tutor de programación en español para coders. Entrega académica de RIWI.

- **Autor:** Danilo Tangarife Bustamante
- **Clan:** Turing

RutaDev es un chat público (sin registro) que responde dudas de programación con un
modelo gratuito de OpenRouter. No hay respuestas simuladas: cada respuesta viene del
modelo y la interfaz muestra el nombre real del modelo que contestó.

## Estructura

```text
src/routes/index.tsx              Página única: el chat
src/routes/api/chat.ts            Endpoint POST /api/chat (solo delega)
src/lib/chat.server.ts            Lógica de servidor: validación, límite, llamada a OpenRouter
src/lib/chat-shared.ts            Reglas compartidas (esquema, límites, modelos gratuitos)
src/lib/chat-client.ts            Llamada del navegador a /api/chat
src/components/chat/ChatApp.tsx   Interfaz: sidebar, aviso de IA, mensajes, compositor
src/components/chat/MessageContent.tsx  Render de texto y bloques de código (sin HTML crudo)
src/styles.css                    Colores y tipografía del diseño
src/test/chat-rules.test.ts       Pruebas de las reglas (bunx vitest run)
drizzle/migrations/               Tabla y función del límite de peticiones
docs/maquetado/index.html         Maquetado HTML estático, NO conectado a la IA
```

> Nota sobre el backend: en esta plataforma la lógica de servidor de Lovable Cloud se
> escribe como ruta de servidor de la app, no como Edge Function independiente. El
> servicio `chat` es `POST /api/chat` y cumple el mismo contrato.

## Contrato de `POST /api/chat`

Petición (`Content-Type: application/json`):

```json
{ "messages": [{ "role": "user", "content": "¿Qué es una variable?" }] }
```

- Solo roles `user` y `assistant`, alternados, empezando y terminando en `user`.
- Máximo 11 mensajes y 1500 caracteres por mensaje. No se aceptan campos extra.
- El navegador envía como contexto solo los últimos 11 mensajes.

Respuesta correcta: `{ "answer": "…", "model": "…" }` (ambos valores reales del proveedor).

Errores: `{ "error": "mensaje en español", "code": "…" }`

| Estado | Código | Cuándo |
| --- | --- | --- |
| 400 | `invalid_json`, `invalid_request` | JSON o formato no válido |
| 403 | `forbidden` | Petición enviada desde otro sitio web |
| 413 / 415 | `too_large`, `invalid_content_type` | Cuerpo muy grande o no JSON |
| 429 | `rate_limited`, `upstream_rate_limited` | Límite propio o del modelo gratuito |
| 502 | `upstream_error`, `upstream_auth` | OpenRouter falló o rechazó la clave |
| 503 | `not_configured`, `unavailable` | Falta la clave o no se pudo comprobar el límite |
| 504 | `timeout` | Más de 45 s sin respuesta |
| 500 | `internal_error` | Error inesperado |

Parámetros del modelo: `max_tokens: 700`, `temperature: 0.2`, tiempo máximo 45 s.

## Configuración

Los secretos se guardan en **Project Settings → Secrets** de Lovable. Nunca van en el
código, en `.env` ni en el repositorio (la exportación para RIWI excluye todos los archivos de entorno reales).

| Nombre | Obligatorio | Descripción |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Sí | Clave de OpenRouter (https://openrouter.ai/keys). Solo se lee en el servidor. |
| `OPENROUTER_MODEL` | No | Modelo gratuito alterno. Por defecto `qwen/qwen3-coder:free`. |
| `RATE_LIMIT_SALT` | Ya creado | Valor aleatorio para anonimizar la IP en el límite de peticiones. |

**Nunca de pago:** solo se aceptan modelos cuyo id termina en `:free` o el router
`openrouter/free`. Cualquier otro valor de `OPENROUTER_MODEL` se ignora y se usa el
modelo por defecto. Si el modelo principal no está disponible (404, 429 o 5xx), se
intenta una vez con `openrouter/free`. Como protección adicional, usa una clave de
OpenRouter sin saldo o con límite de crédito 0.

Después de añadir o cambiar un secreto, la vista previa lo usa de inmediato; la app
publicada lo recibe en la siguiente publicación.

## Límite de peticiones

Límite propio, ad hoc y persistente (la plataforma no ofrece uno estándar):

- 8 peticiones por minuto y 60 por día por dirección IP.
- Se guarda en la tabla `chat_rate_limits` un contador por ventana fija y una huella
  SHA-256 con sal de la IP. No se guardan la IP, los mensajes ni las respuestas.
- Los contadores con más de 2 días se borran solos.

Limitaciones del límite: varias personas detrás de la misma red (por ejemplo, un salón)
comparten cupo; alguien que cambie de IP lo evita; las ventanas fijas permiten una
ráfaga breve en el cambio de ventana; si la base de datos no responde, el chat se
detiene (falla cerrado) para proteger el cupo gratuito.

## Privacidad y limitaciones

- Sin registro ni login. Las conversaciones no se guardan en base de datos ni en el
  navegador: viven en memoria de cada pestaña y se pierden al recargar o al pulsar
  **Nueva conversación**.
- Los mensajes se envían a OpenRouter y al proveedor del modelo. El aviso de IA es
  permanente en la interfaz.
- El servidor no registra mensajes, claves ni errores crudos del proveedor; solo códigos
  cortos y el estado HTTP.
- Los modelos gratuitos tienen cupos y disponibilidad variables; pueden responder lento,
  agotarse o dejar de existir. El tutor puede equivocarse, no tiene internet y no
  ejecuta código.
- Las respuestas se muestran como texto y bloques de código; no se interpreta HTML ni
  Markdown avanzado (listas, tablas, negritas se ven como texto).
- No hay streaming: la respuesta aparece completa.

## Desarrollo

```bash
bun install
bun run dev        # servidor de desarrollo
bunx vitest run    # pruebas de las reglas del chat
bun run build      # compilación
```
