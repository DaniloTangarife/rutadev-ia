import { createFileRoute } from "@tanstack/react-router";

import { ChatApp } from "@/components/chat/ChatApp";

const title = "RutaDev — Asistente de aprendizaje de programación";
const description =
  "Pregunta conceptos, depura tu código y practica programación en español con un tutor de IA. Sin registro.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <ChatApp />;
}
