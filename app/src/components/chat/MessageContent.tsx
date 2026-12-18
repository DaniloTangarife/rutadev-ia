type Block = { type: "text" | "code"; value: string };

/** Separa el texto en párrafos y bloques ``` de código. Nunca interpreta HTML. */
export function splitBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  const fence = /```[\w+#.-]*\n?([\s\S]*?)(?:```|$)/g;
  let cursor = 0;
  for (const match of text.matchAll(fence)) {
    const start = match.index;
    if (start > cursor) blocks.push({ type: "text", value: text.slice(cursor, start) });
    blocks.push({ type: "code", value: (match[1] ?? "").replace(/\n$/, "") });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) blocks.push({ type: "text", value: text.slice(cursor) });
  return blocks.filter((block) => block.value.trim().length > 0);
}

export function MessageContent({ text }: { text: string }) {
  return (
    <div className="space-y-3">
      {splitBlocks(text).map((block, index) =>
        block.type === "code" ? (
          <pre
            key={index}
            tabIndex={0}
            aria-label="Bloque de código"
            className="overflow-x-auto rounded-lg bg-primary p-3 font-mono text-[13px] leading-relaxed text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <code>{block.value}</code>
          </pre>
        ) : (
          <p key={index} className="wrap-break-word whitespace-pre-wrap">
            {block.value.trim()}
          </p>
        ),
      )}
    </div>
  );
}
