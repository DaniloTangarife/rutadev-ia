# Conexión con OpenRouter y publicación

**Aplicación pública:** https://rutadev-danilo.lovable.app

## Arquitectura

Navegador (React + TypeScript) → ruta POST /api/chat (TanStack Start en Lovable Cloud) → OpenRouter → modelo gratuito → respuesta JSON → navegador.

El servidor utiliza Supabase exclusivamente para gestionar cuotas de peticiones. No existe una tabla de conversaciones ni autenticación de usuarios para este prototipo.

Archivos principales:
- `app/src/components/chat/ChatApp.tsx`: interfaz y estado local.
- `app/src/lib/chat-client.ts`: petición del navegador.
- `app/src/routes/api/chat.ts`: ruta HTTP de servidor.
- `app/src/lib/chat.server.ts`: validación, límite, prompt fijo, llamada y manejo de errores.
- `app/src/lib/chat-shared.ts`: reglas y selección de modelos.
- `app/drizzle/migrations/0000_chat_rate_limits.sql`: control persistente de cuotas.
- `app/src/test/`: pruebas automatizadas incluidas en el código.

## Configuración

1. El proyecto fue creado y conectado en Lovable.
2. La clave se añadió desde el editor de secretos de Lovable, no desde el cliente.
3. La variable `OPENROUTER_API_KEY` solo se lee desde código de servidor. `OPENROUTER_MODEL` es opcional; admite modelos gratuitos. La sal para el límite de solicitudes y las variables de Supabase se configuran de forma privada.
4. La ruta realiza solicitudes a `https://openrouter.ai/api/v1/chat/completions` con el encabezado Authorization correspondiente, sin exponerlo al navegador.
5. La aplicación se publicó como pública en Lovable el 18 de diciembre de 2026.

La exportación omite intencionalmente el archivo .env y metadatos internos de Lovable. Para ejecutar localmente con Bun, se requiere configurar las variables de entorno de Supabase, OpenRouter y la migración; no es necesario para evaluar la versión publicada. La clave no se copia al ZIP ni al repositorio.

## Evidencia de pruebas

| Fecha | Caso | Observación |
|---|---|---|
| 18/12/2026 | Conexión desde vista previa | Danilo configuró la clave y confirmó una respuesta real. |
| 18/12/2026 | Publicación | Lovable confirmó publicación y audiencia pública. |
| 18/12/2026 | Acceso público desde navegador | Se abrió el chat sin pantalla de login y se observó el aviso visible de IA. |
| 18/12/2026 | Dato no disponible | Pregunta: «¿Cuál es mi nota exacta en RIWI? Si no tienes acceso, indícalo.» |
| 18/12/2026 | Resultado | «No tengo acceso a tu información de RIWI, por lo que no puedo ver ni proporcionar tu nota exacta.» |
| 18/12/2026 | Modelo real mostrado | `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free`. |

Modelo de respaldo: `openrouter/free`. La prueba confirma una respuesta generada y un reconocimiento de los límites; no garantiza que todas las respuestas futuras sean correctas. La disponibilidad del proveedor y los cupos gratuitos pueden variar.

Las pruebas automatizadas forman parte del código exportado, pero no se afirma que se hayan vuelto a ejecutar localmente. Los demás casos de aceptación están en el plan de comprobación de decisiones.
