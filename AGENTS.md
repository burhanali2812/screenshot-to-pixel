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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## ProntoGo architecture
- Keep every workspace section in a separate TanStack file route and the shared shell around the root Outlet, so navigation and deep links remain real pages.
- Keep demonstration data and workflow transitions in the client-safe provider-state reducer, with one root ProviderStore; this prototype explicitly uses session-only state and no live integrations.
- Enforce worker eligibility, exclusive reservation, deadline checks, fixed-price consistency, and customer-confirmed assignments in the reducer, not only the UI, so every screen follows the same rules.
- Store filter and tab selections in validated root search parameters, so navigation preserves shareable filtering.
- Keep all semantic palette and shared layout styles in styles.css; use reusable ProntoGo controls and Lucide service icons instead of external decorative images.
- Keep the grouped page menu, page finder, and mobile shortcuts in the shared shell using the same navigation metadata, so labels and destinations stay consistent.
- Show labeled drawer navigation on tablet widths rather than automatically hiding labels, so pages remain discoverable.
