<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Asset and PM navigation share a building/system/unit/equipment tree using existing imported parent references and normalized numbered-unit names; PM branches include expandable task leaves that select individual schedules in place, while assets open equipment details. Render closed branches lazily and paginate open lists to avoid large-page freezes.
- Assets and PM Schedule initially fetch only navigation labels and hierarchy; defer detail queries and right-hand lists until an explicit building, system, equipment, or task selection, and scope detail reads to that selection.
- Parts shelving uses company-scoped shelves and physical stock items with database-enforced membership/write permissions; seed eight shelves per configured area when a company is created and load item details only for the selected shelf to keep navigation fast.
- Render parts shelving as physical rack tiers with item boxes; unselected tiers show stock counts and load their boxes only when selected, so visual shelving does not require fetching all stock details.
- Custom asset buildings are company-scoped `asset_buildings` records merged with classified asset labels in navigation and building pickers, so empty user-created buildings persist without placeholder equipment.
