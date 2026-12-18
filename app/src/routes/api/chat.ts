import { createFileRoute } from "@tanstack/react-router";

// POST /api/chat — endpoint real del tutor. Toda la lógica vive en src/lib/chat.server.ts.
export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleChat } = await import("@/lib/chat.server");
        return handleChat(request);
      },
    },
  },
});
