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

## Project architecture
- Use TanStack Start file routes with shared presentation components; route search parameters own discovery filters so links and browser navigation reproduce results.
- Published listings come from Supabase through `src/lib/public-listings.ts`; localities and categories through `src/lib/reference-data.ts`. Never add sample listings, ratings or reviews, and never show an illustrative photo as if it were the venue. There are no payments and no visitor accounts. Only the internal panel at `/admin` has sign-in (`src/lib/admin.ts`); every server function there must check the admin itself.
- Load Leaflet dynamically after hydration; browser-only map imports must not enter the SSR module graph.

## Database: exception to the Lovable block above
- The database is our own Supabase project, not Lovable Cloud, and it is not connected to Lovable. Lovable must not create or change tables, and must not enable its own database.
- Schema changes are SQL files in `supabase/migrations/`, reviewed in a pull request. Never edit a migration that was already applied: add a new one.
- Every new table needs RLS policies and explicit `grant` statements. Read `docs/DATABASE_SCHEMA.md` first.
