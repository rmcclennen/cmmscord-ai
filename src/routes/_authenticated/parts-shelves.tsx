import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Layers3, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMyCompanies } from "@/hooks/use-companies";
import { useMyRoles } from "@/hooks/use-my-roles";
import { SHELF_AREAS, shelfItemSchema } from "@/lib/parts-shelving";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/parts-shelves")({
  head: () => ({ meta: [
    { title: "Parts Shelving | AssetCareConnect" },
    { name: "description", content: "Organize plant spare parts by building, shelf number, and bin location with editable stock quantities." },
    { property: "og:title", content: "Parts Shelving | AssetCareConnect" },
    { property: "og:description", content: "Building-specific shelves, numbered storage locations, and spare part quantities." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PartsShelvesPage,
});

type Shelf = Database["public"]["Tables"]["parts_shelves"]["Row"];
type Item = Database["public"]["Tables"]["parts_shelf_items"]["Row"];
type ItemForm = { id?: string; shelf_id: string; name: string; part_number: string; position: string; quantity: string; unit: string; notes: string };
type ShelfForm = { id?: string; label: string; location: string; ordinal: number };

function PartsShelvesPage() {
  const { companies, loading: companiesLoading } = useMyCompanies();
  const { roles } = useMyRoles();
  const canWrite = roles.some((role) => role !== "viewer");
  const [chosenCompany, setChosenCompany] = useState("");
  const companyId = chosenCompany || companies[0]?.id || "";
  const [area, setArea] = useState<string>(SHELF_AREAS[0]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [shelfForm, setShelfForm] = useState<ShelfForm | null>(null);
  const [itemForm, setItemForm] = useState<ItemForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: "shelf" | "item"; id: string; label: string } | null>(null);
  const client = useQueryClient();

  const shelvesQuery = useQuery({
    queryKey: ["parts-shelves", companyId], enabled: Boolean(companyId),
    queryFn: async () => {
      const { data, error } = await supabase.from("parts_shelves").select("*, parts_shelf_items(count)").eq("company_id", companyId).order("ordinal");
      if (error) throw error;
      return data ?? [];
    },
  });
  const shelves = shelvesQuery.data ?? [];
  const areaShelves = shelves.filter((shelf) => shelf.area === area);
  const selected = areaShelves.find((shelf) => shelf.id === selectedId) ?? areaShelves[0];
  const itemsQuery = useQuery({
    queryKey: ["parts-shelf-items", companyId, selected?.id], enabled: Boolean(selected),
    queryFn: async () => {
      if (!selected) return [];
      const { data, error } = await supabase.from("parts_shelf_items").select("*").eq("company_id", companyId).eq("shelf_id", selected.id).order("position").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });
  const items = itemsQuery.data ?? [];
  const visibleItems = items.filter((item) => `${item.name} ${item.part_number} ${item.position}`.toLowerCase().includes(search.toLowerCase()));
  async function refresh() {
    await Promise.all([
      client.invalidateQueries({ queryKey: ["parts-shelves", companyId] }),
      client.invalidateQueries({ queryKey: ["parts-shelf-items", companyId] }),
    ]);
  }
  const saveShelf = useMutation({
    mutationFn: async () => {
      if (!shelfForm?.label.trim()) throw new Error("Enter a shelf number or name.");
      const values = { label: shelfForm.label.trim(), location: shelfForm.location.trim() };
      const result = shelfForm.id
        ? await supabase.from("parts_shelves").update(values).eq("id", shelfForm.id).eq("company_id", companyId).select("id").single()
        : await supabase.from("parts_shelves").insert({ ...values, company_id: companyId, area, ordinal: shelfForm.ordinal }).select("id").single();
      if (result.error) throw result.error;
      return result.data;
    },
    onSuccess: async (saved) => { setSelectedId(saved.id); setShelfForm(null); await refresh(); toast.success("Shelf saved"); },
    onError: (error: Error) => toast.error(error.message),
  });
  const saveItem = useMutation({
    mutationFn: async () => {
      if (!itemForm) throw new Error("Select an item.");
      const values = shelfItemSchema.parse(itemForm);
      const result = itemForm.id
        ? await supabase.from("parts_shelf_items").update(values).eq("id", itemForm.id).eq("company_id", companyId).select("id").single()
        : await supabase.from("parts_shelf_items").insert({ ...values, company_id: companyId }).select("id").single();
      if (result.error) throw result.error;
    },
    onSuccess: async () => { setItemForm(null); await refresh(); toast.success("Item saved"); },
    onError: (error: Error) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: async () => {
      if (!deleteTarget) throw new Error("Select an item or shelf.");
      const table = deleteTarget.kind === "shelf" ? "parts_shelves" : "parts_shelf_items";
      const { error } = await supabase.from(table).delete().eq("id", deleteTarget.id).eq("company_id", companyId).select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => { setDeleteTarget(null); await refresh(); toast.success("Removed"); },
    onError: (error: Error) => toast.error(error.message),
  });
  function newItem() {
    if (!selected) return;
    setItemForm({ shelf_id: selected.id, name: "", part_number: "", position: "", quantity: "1", unit: "ea", notes: "" });
  }
  function editItem(item: Item) {
    setItemForm({ ...item, quantity: String(item.quantity) });
  }
  function editShelf(shelf: Shelf) { setShelfForm({ ...shelf }); }
  function selectArea(value: string) { setArea(value); setSelectedId(""); setSearch(""); }
  const busy = saveShelf.isPending || saveItem.isPending || remove.isPending;
  const error = shelvesQuery.error ?? itemsQuery.error;

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <div><div className="mb-1 flex items-center gap-2 text-sm font-semibold text-primary"><Layers3 className="size-4" /> STORES & SPARES</div><h1 className="text-3xl font-bold">Parts Shelving</h1></div>
        <div className="flex flex-wrap items-center gap-2">
          {companies.length > 1 && <Select value={companyId} onValueChange={(value) => { setChosenCompany(value); setSelectedId(""); }}><SelectTrigger aria-label="Company" className="w-56"><SelectValue /></SelectTrigger><SelectContent>{companies.map((company) => <SelectItem key={company.id} value={company.id}>{company.name}</SelectItem>)}</SelectContent></Select>}
          <Button variant="outline" asChild><Link to="/inventory"><Package className="size-4" /> Parts Inventory</Link></Button>
        </div>
      </header>
      {error && <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 border border-destructive p-4 text-destructive">{error.message}<Button variant="outline" onClick={() => void refresh()}>Retry</Button></div>}
      {!companyId && <p className="py-8 text-muted-foreground">{companiesLoading ? "Loading company…" : "Join a company to view its shelves."}</p>}
      {companyId && <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-20">
          <h2 className="mb-3 text-xs font-bold uppercase text-muted-foreground">Buildings & areas</h2>
          <nav aria-label="Parts storage areas" className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {SHELF_AREAS.map((name, index) => <Button key={name} variant={area === name ? "secondary" : "ghost"} aria-current={area === name ? "page" : undefined} onClick={() => selectArea(name)} className="h-11 shrink-0 justify-start gap-3 lg:w-full"><span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span><span className="truncate">{name}</span></Button>)}
          </nav>
        </aside>
        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-2xl font-bold"><Building2 className="size-5 text-primary" /> {area}</h2><p className="mt-1 text-sm text-muted-foreground">{areaShelves.length} shelves · {areaShelves.reduce((total, shelf) => total + (shelf.parts_shelf_items[0]?.count ?? 0), 0)} part lines</p></div>
            {canWrite && <Button variant="outline" disabled={shelvesQuery.isLoading} onClick={() => { const ordinal = Math.max(0, ...areaShelves.map((shelf) => shelf.ordinal)) + 1; setShelfForm({ label: `Shelf ${ordinal}`, location: "", ordinal }); }}><Plus className="size-4" /> Add shelf</Button>}
          </div>
          {shelvesQuery.isLoading ? <p className="py-12 text-muted-foreground">Loading shelves…</p> : <div className="grid items-start gap-6 xl:grid-cols-[310px_minmax(0,1fr)]">
            <div className="min-w-0 border-x-4 border-border bg-muted/40 px-2 pt-2" aria-label={`${area} shelving rack`}>
              {areaShelves.map((shelf) => <div key={shelf.id} className="mb-2 border-b-4 border-border pb-2"><Button variant="ghost" aria-pressed={selected?.id === shelf.id} onClick={() => { setSelectedId(shelf.id); setSearch(""); }} className={`h-auto min-h-20 w-full justify-between gap-3 whitespace-normal rounded-sm px-3 py-3 text-left ${selected?.id === shelf.id ? "bg-accent text-accent-foreground ring-1 ring-primary" : "bg-card"}`}><span className="min-w-0"><span className="block break-words text-base font-bold">{shelf.label}</span><span className="mt-1 block break-words text-xs font-normal text-muted-foreground">{shelf.location || "Location not assigned"}</span></span><span className="flex shrink-0 flex-col items-center gap-1"><Package className="size-5" /><span className="text-xs">{shelf.parts_shelf_items[0]?.count ?? 0} lines</span></span></Button></div>)}
              {!areaShelves.length && <p className="p-6 text-sm text-muted-foreground">No shelves in this area.</p>}
            </div>
            {selected && <section className="min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"><div className="min-w-0"><h3 className="break-words text-xl font-bold">{selected.label}</h3><p className="mt-1 break-words text-sm text-muted-foreground">{selected.location || "Location not assigned"}</p></div>{canWrite && <div className="flex gap-1"><Button variant="ghost" size="icon" title="Edit shelf" aria-label="Edit shelf" onClick={() => editShelf(selected)}><Pencil className="size-4" /></Button><Button variant="ghost" size="icon" title="Delete empty shelf" aria-label="Delete empty shelf" disabled={(selected.parts_shelf_items[0]?.count ?? 0) > 0} onClick={() => setDeleteTarget({ kind: "shelf", id: selected.id, label: selected.label })}><Trash2 className="size-4" /></Button></div>}</div>
              <div className="my-4 flex flex-wrap gap-2"><div className="relative min-w-40 flex-1"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Search shelf items" placeholder="Search parts or bin locations" className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} /></div>{canWrite && <Button onClick={newItem}><Plus className="size-4" /> Add item</Button>}</div>
              {itemsQuery.isLoading ? <p className="py-12 text-muted-foreground">Loading items…</p> : !visibleItems.length ? <div className="border-y border-dashed py-14 text-center"><Package className="mx-auto mb-3 size-9 text-muted-foreground" /><h4 className="font-semibold">{search ? "No matching items" : "Shelf is empty"}</h4></div> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b bg-muted text-xs uppercase text-muted-foreground"><tr><th className="p-3">Part / number</th><th className="p-3">Position / bin</th><th className="p-3 text-right">Quantity</th>{canWrite && <th className="p-3"><span className="sr-only">Actions</span></th>}</tr></thead><tbody>{visibleItems.map((item) => <tr key={item.id} className="border-b"><td className="p-3"><div className="max-w-64 break-words font-semibold">{item.name}</div><div className="mt-1 font-mono text-xs text-muted-foreground">{item.part_number || "—"}</div>{item.notes && <p className="mt-1 max-w-64 break-words text-xs text-muted-foreground">{item.notes}</p>}</td><td className="max-w-40 break-words p-3">{item.position || "—"}</td><td className="whitespace-nowrap p-3 text-right font-mono">{item.quantity} <span className="text-xs text-muted-foreground">{item.unit}</span></td>{canWrite && <td className="p-2"><div className="flex"><Button size="icon" variant="ghost" aria-label={`Edit ${item.name}`} title="Edit item or move shelf" onClick={() => editItem(item)}><Pencil className="size-4" /></Button><Button size="icon" variant="ghost" aria-label={`Remove ${item.name}`} title="Remove item" onClick={() => setDeleteTarget({ kind: "item", id: item.id, label: item.name })}><Trash2 className="size-4" /></Button></div></td>}</tr>)}</tbody></table></div>}
            </section>}
          </div>}
        </section>
      </div>}
      <Dialog open={Boolean(shelfForm)} onOpenChange={(open) => { if (!open && !busy) setShelfForm(null); }}><DialogContent><DialogHeader><DialogTitle>{shelfForm?.id ? "Edit shelf" : "Add shelf"}</DialogTitle><DialogDescription>{area}</DialogDescription></DialogHeader>{shelfForm && <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); saveShelf.mutate(); }}><div className="space-y-2"><Label htmlFor="shelf-label">Shelf number / name</Label><Input id="shelf-label" required value={shelfForm.label} onChange={(event) => setShelfForm({ ...shelfForm, label: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="shelf-location">Physical location</Label><Input id="shelf-location" placeholder="North wall, rack A" value={shelfForm.location} onChange={(event) => setShelfForm({ ...shelfForm, location: event.target.value })} /></div><Button type="submit" disabled={busy}>{saveShelf.isPending ? "Saving…" : "Save shelf"}</Button></form>}</DialogContent></Dialog>
      <Dialog open={Boolean(itemForm)} onOpenChange={(open) => { if (!open && !busy) setItemForm(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{itemForm?.id ? "Edit item" : "Add shelf item"}</DialogTitle><DialogDescription>{area} · {selected?.label}</DialogDescription></DialogHeader>{itemForm && <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); saveItem.mutate(); }}><div className="space-y-2 sm:col-span-2"><Label htmlFor="item-shelf">Building / shelf</Label><Select value={itemForm.shelf_id} onValueChange={(value) => setItemForm({ ...itemForm, shelf_id: value })}><SelectTrigger id="item-shelf"><SelectValue /></SelectTrigger><SelectContent>{SHELF_AREAS.flatMap((name) => shelves.filter((shelf) => shelf.area === name).map((shelf) => <SelectItem key={shelf.id} value={shelf.id}>{name} — {shelf.label}</SelectItem>))}</SelectContent></Select></div>{([ ["name", "Part name"], ["part_number", "Part number"], ["position", "Position / bin"], ["quantity", "Quantity"], ["unit", "Unit"] ] as const).map(([key, label]) => <div key={key} className={`space-y-2 ${key === "name" ? "sm:col-span-2" : ""}`}><Label htmlFor={`item-${key}`}>{label}</Label><Input id={`item-${key}`} required={key === "name" || key === "unit" || key === "quantity"} type={key === "quantity" ? "number" : "text"} min={key === "quantity" ? 0 : undefined} step={key === "quantity" ? "any" : undefined} value={itemForm[key]} onChange={(event) => setItemForm({ ...itemForm, [key]: event.target.value })} /></div>)}<div className="space-y-2 sm:col-span-2"><Label htmlFor="item-notes">Notes</Label><Textarea id="item-notes" value={itemForm.notes} onChange={(event) => setItemForm({ ...itemForm, notes: event.target.value })} /></div><Button type="submit" disabled={busy} className="sm:col-span-2">{saveItem.isPending ? "Saving…" : "Save item"}</Button></form>}</DialogContent></Dialog>
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !busy) setDeleteTarget(null); }}><DialogContent><DialogHeader><DialogTitle>Remove {deleteTarget?.kind}?</DialogTitle><DialogDescription>{deleteTarget?.label}. This cannot be undone.</DialogDescription></DialogHeader><div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={() => remove.mutate()}>{remove.isPending ? "Removing…" : "Remove"}</Button></div></DialogContent></Dialog>
    </main>
  );
}