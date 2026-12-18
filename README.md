# RutaDev — Asistente de aprendizaje con IA

**Autor:** Danilo Tangarife Bustamante  
**Clan:** Turing  
**Trayecto:** 2 · Inteligencia artificial

**Chatbot publicado:** https://rutadev-danilo.lovable.app

RutaDev es un tutor educativo en español que explica conceptos de programación, propone ejercicios y orienta la depuración de errores. Utiliza modelos gratuitos de OpenRouter y muestra el modelo que respondió.

## Entregables

| Requisito | Archivo o enlace |
|---|---|
| Maquetado previo a Lovable | [maquetado/index.html](maquetado/index.html), con CSS y JS propios. |
| Resumen de funciones y decisiones responsables | [docs/decisiones.md](docs/decisiones.md) |
| Conexión con OpenRouter | [app/src/lib/chat.server.ts](app/src/lib/chat.server.ts) y [app/src/routes/api/chat.ts](app/src/routes/api/chat.ts) |
| Chatbot público | https://rutadev-danilo.lovable.app |
| Configuración, arquitectura y pruebas | [docs/lovable.md](docs/lovable.md) |
| Código de la aplicación Lovable | [app/](app/) |

## Cómo probar

1. Abre el enlace público sin iniciar sesión.
2. Pregunta «¿Qué es una variable en JavaScript?».
3. Comprueba la respuesta y el nombre del modelo.
4. Pregunta «¿Cuál es mi nota exacta en RIWI?». El tutor debe reconocer que no tiene acceso a esa información.
5. Pulsa **Nueva conversación** para reiniciar el historial.

El maquetado local se puede abrir directamente en el navegador; es una maqueta, no la conexión a IA. La versión funcional está publicada en Lovable.

## Seguridad y privacidad

Las claves se configuran como secretos del servidor; este repositorio no incluye archivos de entorno reales ni credenciales. No compartas datos sensibles en el chat. El modelo puede equivocarse y no tiene acceso a internet ni a registros académicos; contrasta la información con fuentes confiables.
