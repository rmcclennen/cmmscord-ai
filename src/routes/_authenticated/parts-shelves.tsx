import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Layers3, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useMyCompanies } from "@/hooks/use-companies";
import { useMyRoles } from "@/hooks/use-my-roles";
import { INITIAL_SHELVES_PER_AREA, SHELF_AREAS, shelfAreasFrom, shelfItemSchema } from "@/lib/parts-shelving";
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
  const [chosenArea, setArea] = useState<string>(SHELF_AREAS[0]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(12);
  const [shelfForm, setShelfForm] = useState<ShelfForm | null>(null);
  const [itemForm, setItemForm] = useState<ItemForm | null>(null);
  const [areaForm, setAreaForm] = useState<{ original?: string; name: string } | null>(null);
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
  const areas = shelfAreasFrom(shelves);
  const area = areas.includes(chosenArea) || !areas.length ? chosenArea : areas[0]!;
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
  const saveArea = useMutation({
    mutationFn: async () => {
      const name = areaForm?.name.trim() ?? "";
      if (!areaForm || !name) throw new Error("Enter a building name.");
      if (name !== areaForm.original && areas.some((a) => a.toLowerCase() === name.toLowerCase())) throw new Error("That building already exists.");
      if (areaForm.original) {
        const { error } = await supabase.from("parts_shelves").update({ area: name }).eq("company_id", companyId).eq("area", areaForm.original);
        if (error) throw error;
      } else {
        const rows = Array.from({ length: INITIAL_SHELVES_PER_AREA }, (_, i) => ({ company_id: companyId, area: name, ordinal: i + 1, label: `Shelf ${i + 1}`, location: "" }));
        const { error } = await supabase.from("parts_shelves").insert(rows);
        if (error) throw error;
      }
      return name;
    },
    onSuccess: async (name) => { setAreaForm(null); await refresh(); selectArea(name); toast.success("Building saved"); },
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
  function newItem(shelf: Shelf | undefined = selected) {
    if (!shelf) return;
    setSelectedId(shelf.id);
    setSearch("");
    setItemForm({ shelf_id: shelf.id, name: "", part_number: "", position: "", quantity: "1", unit: "ea", notes: "" });
  }
  function editItem(item: Item) {
    setItemForm({ ...item, quantity: String(item.quantity) });
  }
  function editShelf(shelf: Shelf) { setShelfForm({ ...shelf }); }
  function selectArea(value: string) { setArea(value); setSelectedId(""); setSearch(""); setVisibleCount(12); }
  function selectShelf(shelf: Shelf) { setSelectedId(shelf.id); setSearch(""); setVisibleCount(12); }
  const busy = saveArea.isPending || saveShelf.isPending || saveItem.isPending || remove.isPending;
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
            {areas.map((name, index) => <Button key={name} variant={area === name ? "secondary" : "ghost"} aria-current={area === name ? "page" : undefined} onClick={() => selectArea(name)} className="h-11 shrink-0 justify-start gap-3 lg:w-full"><span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, "0")}</span><span className="truncate">{name}</span></Button>)}
          </nav>
          {canWrite && <Button variant="outline" className="mt-2 w-full" onClick={() => setAreaForm({ name: "" })}><Plus className="size-4" /> Add building</Button>}
        </aside>
        <section className="min-w-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-2xl font-bold"><Building2 className="size-5 text-primary" /> {area}{canWrite && areaShelves.length > 0 && <Button variant="ghost" size="icon" aria-label="Rename building" onClick={() => setAreaForm({ original: area, name: area })}><Pencil className="size-4" /></Button>}</h2><p className="mt-1 text-sm text-muted-foreground">{areaShelves.length} shelves · {areaShelves.reduce((total, shelf) => total + (shelf.parts_shelf_items[0]?.count ?? 0), 0)} part lines</p></div>
            {canWrite && <Button variant="outline" disabled={shelvesQuery.isLoading} onClick={() => { const ordinal = Math.max(0, ...areaShelves.map((shelf) => shelf.ordinal)) + 1; setShelfForm({ label: `Shelf ${ordinal}`, location: "", ordinal }); }}><Plus className="size-4" /> Add shelf</Button>}
          </div>
          {selected && <div className="relative mb-5 max-w-md"><Search className="absolute left-3 top-3 size-4 text-muted-foreground" /><Input aria-label="Search shelf items" placeholder={`Search ${selected.label} parts or bins`} className="pl-9" value={search} onChange={(event) => { setSearch(event.target.value); setVisibleCount(12); }} /></div>}
          {shelvesQuery.isLoading ? <p className="py-12 text-muted-foreground">Loading shelves…</p> : <div className="storage-rack" aria-label={`${area} shelving rack`}>
            {areaShelves.map((shelf) => {
              const isSelected = selected?.id === shelf.id;
              const count = shelf.parts_shelf_items[0]?.count ?? 0;
              return <section key={shelf.id} className="storage-shelf" aria-label={shelf.label} data-selected={isSelected}>
                <div className="flex min-w-0 items-start justify-between gap-2 px-3 pt-4 sm:px-5">
                  <Button variant="ghost" aria-pressed={isSelected} onClick={() => selectShelf(shelf)} className="h-auto min-w-0 justify-start whitespace-normal px-2 py-1 text-left">
                    <span className="min-w-0"><span className="block break-words font-bold">{shelf.label}</span><span className="block break-words text-xs font-normal text-muted-foreground">{shelf.location || "Location not assigned"} · {count} items</span></span>
                  </Button>
                  {canWrite && <div className="flex shrink-0 gap-1"><Button variant="ghost" size="icon" title="Edit shelf number and location" aria-label={`Edit ${shelf.label}`} onClick={() => editShelf(shelf)}><Pencil className="size-4" /></Button><Button variant="ghost" size="icon" title="Delete empty shelf" aria-label={`Delete ${shelf.label}`} disabled={count > 0} onClick={() => setDeleteTarget({ kind: "shelf", id: shelf.id, label: shelf.label })}><Trash2 className="size-4" /></Button></div>}
                </div>
                <div className="grid grid-cols-2 items-end gap-3 px-4 pb-3 pt-4 sm:grid-cols-3 sm:px-7 xl:grid-cols-4">
                  {isSelected ? itemsQuery.isLoading ? <p className="col-span-full py-8 text-sm text-muted-foreground">Loading items…</p> : <>
                    {visibleItems.slice(0, visibleCount).map((item) => <Button key={item.id} variant="ghost" className="storage-bin" aria-label={`Edit ${item.name}`} title={item.notes || item.name} disabled={!canWrite} onClick={() => editItem(item)}>
                      <span className="flex w-full items-center justify-between gap-2 text-xs text-muted-foreground"><span className="min-w-0 truncate font-mono">{item.position || "No bin number"}</span>{canWrite && <Pencil className="size-3" />}</span>
                      <span className="storage-bin-label"><span className="line-clamp-2 break-words text-sm font-bold">{item.name}</span><span className="mt-1 block truncate font-mono text-xs text-muted-foreground">{item.part_number || "No part number"}</span></span>
                      <span className="flex w-full items-baseline justify-end gap-1"><span className="font-mono text-lg font-bold">{item.quantity}</span><span className="truncate text-xs text-muted-foreground">{item.unit}</span></span>
                    </Button>)}
                    {search && !visibleItems.length && <p className="col-span-full py-6 text-sm text-muted-foreground">No matching items</p>}
                    {!search && !visibleItems.length && <div className="storage-bin storage-bin-empty" aria-label="Empty bin"><Package className="size-6" /><span className="text-sm text-muted-foreground">Empty shelf</span></div>}
                  </> : <Button variant="ghost" className="storage-bin storage-bin-closed" aria-label={`Open ${shelf.label} items`} onClick={() => selectShelf(shelf)}><Package className="size-6" /><span className="font-semibold">{count ? `${count} items` : "Empty shelf"}</span><span className="text-xs text-muted-foreground">Open shelf</span></Button>}
                  {canWrite && <Button variant="outline" className="storage-bin storage-bin-empty" aria-label={`Add item to ${shelf.label}`} onClick={() => newItem(shelf)}><Plus className="size-6" /><span>Add item</span></Button>}
                  {isSelected && visibleItems.length > visibleCount && <Button variant="outline" onClick={() => setVisibleCount((value) => value + 12)}>Show more ({visibleItems.length - visibleCount})</Button>}
                </div>
                <div className="storage-beam" aria-hidden="true"><span>{String(shelf.ordinal).padStart(2, "0")}</span></div>
              </section>;
            })}
            {!areaShelves.length && <p className="p-6 text-sm text-muted-foreground">No shelves in this area.</p>}
          </div>}
        </section>
      </div>}
      <Dialog open={Boolean(areaForm)} onOpenChange={(open) => { if (!open && !busy) setAreaForm(null); }}><DialogContent><DialogHeader><DialogTitle>{areaForm?.original ? "Rename building" : "Add building"}</DialogTitle><DialogDescription>{areaForm?.original ? "All shelves and items move with the new name." : `Creates ${INITIAL_SHELVES_PER_AREA} numbered shelves.`}</DialogDescription></DialogHeader>{areaForm && <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); saveArea.mutate(); }}><div className="space-y-2"><Label htmlFor="area-name">Building name</Label><Input id="area-name" required autoFocus value={areaForm.name} onChange={(event) => setAreaForm({ ...areaForm, name: event.target.value })} /></div><Button type="submit" disabled={busy}>{saveArea.isPending ? "Saving…" : "Save building"}</Button></form>}</DialogContent></Dialog>
      <Dialog open={Boolean(shelfForm)} onOpenChange={(open) => { if (!open && !busy) setShelfForm(null); }}><DialogContent><DialogHeader><DialogTitle>{shelfForm?.id ? "Edit shelf" : "Add shelf"}</DialogTitle><DialogDescription>{area}</DialogDescription></DialogHeader>{shelfForm && <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); saveShelf.mutate(); }}><div className="space-y-2"><Label htmlFor="shelf-label">Shelf number / name</Label><Input id="shelf-label" required value={shelfForm.label} onChange={(event) => setShelfForm({ ...shelfForm, label: event.target.value })} /></div><div className="space-y-2"><Label htmlFor="shelf-location">Physical location</Label><Input id="shelf-location" placeholder="North wall, rack A" value={shelfForm.location} onChange={(event) => setShelfForm({ ...shelfForm, location: event.target.value })} /></div><Button type="submit" disabled={busy}>{saveShelf.isPending ? "Saving…" : "Save shelf"}</Button></form>}</DialogContent></Dialog>
      <Dialog open={Boolean(itemForm)} onOpenChange={(open) => { if (!open && !busy) setItemForm(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{itemForm?.id ? "Edit item" : "Add shelf item"}</DialogTitle><DialogDescription>{area} · {selected?.label}</DialogDescription></DialogHeader>{itemForm && <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); saveItem.mutate(); }}><div className="space-y-2 sm:col-span-2"><Label htmlFor="item-shelf">Building / shelf</Label><Select value={itemForm.shelf_id} onValueChange={(value) => setItemForm({ ...itemForm, shelf_id: value })}><SelectTrigger id="item-shelf"><SelectValue /></SelectTrigger><SelectContent>{areas.flatMap((name) => shelves.filter((shelf) => shelf.area === name).map((shelf) => <SelectItem key={shelf.id} value={shelf.id}>{name} — {shelf.label}</SelectItem>))}</SelectContent></Select></div>{([ ["name", "Part name"], ["part_number", "Part number"], ["position", "Position / bin"], ["quantity", "Quantity"], ["unit", "Unit"] ] as const).map(([key, label]) => <div key={key} className={`space-y-2 ${key === "name" ? "sm:col-span-2" : ""}`}><Label htmlFor={`item-${key}`}>{label}</Label><Input id={`item-${key}`} required={key === "name" || key === "unit" || key === "quantity"} type={key === "quantity" ? "number" : "text"} min={key === "quantity" ? 0 : undefined} step={key === "quantity" ? "any" : undefined} value={itemForm[key]} onChange={(event) => setItemForm({ ...itemForm, [key]: event.target.value })} /></div>)}<div className="space-y-2 sm:col-span-2"><Label htmlFor="item-notes">Notes</Label><Textarea id="item-notes" value={itemForm.notes} onChange={(event) => setItemForm({ ...itemForm, notes: event.target.value })} /></div><div className="flex flex-wrap justify-between gap-2 sm:col-span-2">{itemForm.id && <Button type="button" variant="outline" disabled={busy || !canWrite} onClick={() => { if (!itemForm.id) return; setDeleteTarget({ kind: "item", id: itemForm.id, label: itemForm.name }); setItemForm(null); }}><Trash2 className="size-4" /> Remove item</Button>}<Button type="submit" disabled={busy || !canWrite}>{saveItem.isPending ? "Saving…" : "Save item"}</Button></div></form>}</DialogContent></Dialog>
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !busy) setDeleteTarget(null); }}><DialogContent><DialogHeader><DialogTitle>Remove {deleteTarget?.kind}?</DialogTitle><DialogDescription>{deleteTarget?.label}. This cannot be undone.</DialogDescription></DialogHeader><div className="flex justify-end gap-2"><Button variant="outline" disabled={busy} onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="destructive" disabled={busy} onClick={() => remove.mutate()}>{remove.isPending ? "Removing…" : "Remove"}</Button></div></DialogContent></Dialog>
    </main>
  );
}