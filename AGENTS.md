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

## Nihongo Quest architecture

- No backend, accounts or paid/keyed APIs: all progress lives in the browser's localStorage (one versioned key) and speech uses the built-in Web Speech API. Why: the app must work offline and cost nothing to run.
- Game rules (hearts, XP, daily goal, streak, lesson unlocks, review scheduling, backup parsing) are pure functions in `src/game/engine.ts` that take `now` as an argument; `src/game/store.ts` is the only place that reads the clock and storage. Why: rules stay testable (`src/test/engine.test.ts`) and time-dependent behaviour is deterministic.
- Lesson content lives only in `src/game/curriculum.ts`; exercise ids are derived from position and are stored in saved progress, so append rather than reorder. Why: reordering would mismatch learners' saved review queues.
- Saved progress is read in an effect after hydration (`AppShell`), never during server render. Why: avoids hydration mismatches.
- Offline support uses `vite-plugin-pwa` (generateSW) and is registered only from `src/lib/pwa.ts`, which refuses dev, iframes and Lovable preview hosts. Why: a service worker in previews serves stale code.
