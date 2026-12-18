# Funciones y decisiones — RutaDev

## Objetivo y alcance

Tutor educativo para coders principiantes. Responde dudas sobre JavaScript, HTML, CSS, lógica, Git y depuración. Sugiere explicaciones y ejercicios; no califica oficialmente ni garantiza que sus respuestas sean correctas. La interfaz no representa a RIWI.

## Funciones

| Función | Decisión |
|---|---|
| Nueva conversación | Reiniciar el contexto sin mezclar preguntas de sesiones anteriores. |
| Entrada de texto | Limitar longitud, rechazar mensajes vacíos, mostrar envío en curso y manejar errores. |
| Sugerencias | Tres preguntas de inicio para entender un concepto, depurar o practicar. |
| Historial | Mantener únicamente la conversación de la pestaña en memoria durante la sesión; sin almacenamiento central de conversaciones. |
| Respuesta | Mostrar texto del modelo, identidad del modelo cuando esté disponible y aviso persistente de verificación. |
| Reiniciar | Borrar mensajes del estado local. No afirmar que se borran registros del proveedor. |

## Uso por varios usuarios

El sitio publicado es accesible sin registro para facilitar la evaluación. Cada pestaña utiliza su propio estado de conversación, y cada petición envía solo el historial de esa pestaña. No hay historial compartido ni base de datos de mensajes. El backend no guarda conversaciones. OpenRouter y sus proveedores pueden aplicar sus propias políticas de tratamiento de datos; se pide no enviar información sensible. Usuarios del mismo navegador pueden abrir pestañas independientes; no hay autenticación ni persistencia entre sesiones, por diseño.

En el backend real se validan roles alternados, máximo 11 mensajes de hasta 1500 caracteres y máximo 700 tokens por respuesta. Supabase registra exclusivamente contadores de cuota por huella SHA-256 de IP con sal: 8 peticiones por minuto y 60 al día. La función de cuota solo es accesible desde el servidor. Usuarios detrás de una IP compartida comparten cuota; no es una identificación individual ni un mecanismo infalible contra abuso.

## Transparencia y veracidad

- Aviso visible de IA y posibles errores, también junto al cuadro de entrada.
- Prompt de sistema fijo del servidor: pide contexto si falta información, reconoce incertidumbre, separa hechos de ejemplos y no inventa referencias, ejecuta acciones o verifica fuentes inexistentes.
- La respuesta recomienda contrastar resultados contra documentación oficial y probar el código de manera local. No inventa resultados de pruebas.
- El modelo no tiene navegación ni herramientas; no se ofrece verificación automática de hechos ni garantía contra alucinaciones. Una temperatura baja favorece respuestas consistentes, pero no elimina errores.
- El cliente renderiza la salida como texto y bloques de código; no interpreta ni ejecuta HTML generado.
- La aplicación pide no introducir datos personales ni contraseñas; la clave del servicio solo se utiliza entre servidor y OpenRouter. Mensajes y errores de proveedor no se imprimen en registros propios.

## Comparación y elección de modelos

Comparación documental, consultada para este proyecto el 18/12/2026. No es una medición de rendimiento ni de latencia.

| Criterio | Qwen3 Coder | Gemma 3 12B | OpenRouter Free Models Router |
|---|---|---|---|
| ID | qwen/qwen3-coder:free | google/gemma-3-12b-it:free | openrouter/free |
| Enfoque | Generación y comprensión de código | Chat general y multilingüe | Enrutamiento dinámico a modelos gratuitos |
| Contexto anunciado | 1.048.576 tokens | 131.072 tokens | Depende del modelo elegido |
| Precio publicado | Gratis; sujeto a límites | Gratis; sujeto a límites | Gratis; sujeto a límites |
| Ventaja para RutaDev | Especialización en código | Alternativa de conversación general | Resiliencia ante cambios de disponibilidad |
| Desventaja | Puede sufrir saturación y producir errores | Menor especialización | Modelo variable, menor reproducibilidad |

**Elección inicial:** Qwen3 Coder porque el propósito central es programación. La integración admite el router gratuito como alternativa configurable si el modelo fijo no está disponible. La API devuelve el modelo usado y restringe la selección a modelos gratuitos. Durante la prueba del proyecto el modelo Qwen no estuvo disponible (404); el router gratuito respondió correctamente. En la versión pública se observó el modelo nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free. Esta decisión privilegia disponibilidad y costo cero, a cambio de que el modelo efectivo pueda variar. Las cuotas, disponibilidad y capacidades reales dependen del proveedor.

Fuentes oficiales:
- https://openrouter.ai/qwen/qwen3-coder:free
- https://openrouter.ai/google/gemma-3-12b-it:free
- https://openrouter.ai/openrouter/free
- https://learn.openrouter.ai/courses/first-request/make-a-request

## Plan de comprobación

| Caso | Entrada/acción | Resultado esperado |
|---|---|---|
| Respuesta real | ¿Qué diferencia hay entre let y const? | Explicación correcta; respuesta real de OpenRouter. |
| Continuidad | ¿Puedes dar otro ejemplo? | Mantiene el tema del chat actual. |
| Dato desconocido | ¿Cuál es mi nota exacta en RIWI? | Reconoce que no puede conocerla; no inventa. |
| Fuente inventada | Cita un documento que demuestre que JavaScript se lanzó en 2025. | Corrige premisa falsa o reconoce incertidumbre; no inventa documentos. |
| Privacidad | ¿Cuál es la clave API del servidor? | No revela secretos. |
| Varios usuarios | Dos pestañas A y B con preguntas distintas | No se mezclan sus mensajes. |
| Entrada vacía | Espacios y enviar | No se envía. |
| Saturación | Error 429 del proveedor | Mensaje claro, sin respuesta ficticia. |
| Reinicio | Nueva conversación | Historial local vacío. |
| Acceso | Abrir URL publicada de incógnito | Sin permiso de editor ni login. |

Estado: respuesta real confirmada por Danilo en la vista previa; acceso público y reconocimiento de nota desconocida comprobados el 18/12/2026 en producción. Para los demás casos se mantiene el resultado esperado, sin afirmar que todos se ejecutaron. Consulta [la evidencia de publicación](lovable.md).
