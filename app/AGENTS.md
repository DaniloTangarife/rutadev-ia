<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## RutaDev

- The tutor chat calls OpenRouter directly from the server (`src/lib/chat.server.ts`, exposed as `POST /api/chat`), not the Lovable AI gateway. Why: explicit requirement of the academic brief; overrides the "AI gateway" line above.
- Only free OpenRouter models are allowed; the allow-rule lives in `resolveFreeModel` in `src/lib/chat-shared.ts`. Why: the project must never incur paid usage.
- Request rules shared by browser and server live in `src/lib/chat-shared.ts`; change them there and in `src/test/chat-rules.test.ts` together. Why: one source of truth for validation.
- Server code logs short codes and HTTP statuses only, never messages, keys or raw upstream bodies. Why: privacy requirement.
- Conversations stay in React state only: no database, localStorage or sessionStorage. Why: privacy requirement.
