import { useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Search, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { buildingOf } from "@/lib/cmms";
import { useAssetBuildings } from "@/hooks/use-asset-buildings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type AssetChoice = {
  id: string;
  name: string;
  tag_number: string | null;
  building: string | null;
  location_name: string | null;
};

export function AssignAssetsBuildingDialog({ trigger }: { trigger: ReactNode }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [destination, setDestination] = useState("Headworks");
  const [selected, setSelected] = useState<Record<string, AssetChoice>>({});
  const buildings = useAssetBuildings(open);
  const selectedAssets = Object.values(selected);

  const assetsQuery = useQuery({
    queryKey: ["assign-building-assets", search.trim()],
    enabled: open,
    queryFn: async () => {
      const term = search.trim().replace(/[%,()."\\]/g, " ");
      let query = supabase
        .from("assets")
        .select("id, name, tag_number, building, location_name")
        .order("name")
        .limit(60);
      if (term) {
        query = query.or(`name.ilike.%${term}%,tag_number.ilike.%${term}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as AssetChoice[];
    },
  });

  const moveAssets = useMutation({
    mutationFn: async () => {
      const ids = selectedAssets.map((asset) => asset.id);
      if (!ids.length) throw new Error("Select at least one piece of equipment.");
      if (!destination) throw new Error("Choose a destination building.");
      const { data, error } = await supabase
        .from("assets")
        .update({ building: destination })
        .in("id", ids)
        .select("id");
      if (error) throw error;
      if ((data ?? []).length !== ids.length) {
        throw new Error("Some equipment could not be moved. Check your editing permission and try again.");
      }
      return ids.length;
    },
    onSuccess: (count) => {
      toast.success(`${count} ${count === 1 ? "asset" : "assets"} assigned to ${destination}`);
      setOpen(false);
      setSelected({});
      setSearch("");
      for (const key of ["asset-navigation", "assets-all", "pm-navigation", "pms", "asset", "assign-building-assets"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    onError: (error: Error) => toast.error(error.message || "Could not assign equipment."),
  });

  const toggleAsset = (asset: AssetChoice) => {
    setSelected((current) => {
      const next = { ...current };
      if (next[asset.id]) delete next[asset.id];
      else next[asset.id] = asset;
      return next;
    });
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!moveAssets.isPending) setOpen(nextOpen); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] max-w-2xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Building2 className="size-5 text-primary" /> Assign equipment to a building</DialogTitle>
          <DialogDescription>
            Select one or more assets, then choose where they belong. Their PMs, manuals, work orders, and parts stay linked.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="space-y-2">
            <Label htmlFor="assign-building-search">Find equipment</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="assign-building-search"
                className="pl-9"
                placeholder="Search by equipment name or tag number"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {selectedAssets.length > 0 && (
            <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-xs font-semibold">{selectedAssets.length} selected</p>
              <div className="flex flex-wrap gap-1.5">
                {selectedAssets.map((asset) => (
                  <Badge key={asset.id} variant="secondary" className="max-w-full gap-1 py-1">
                    <span className="truncate">{asset.name}</span>
                    <button type="button" aria-label={`Remove ${asset.name} from selection`} onClick={() => toggleAsset(asset)}>
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-border">
            {assetsQuery.isLoading && <p className="p-6 text-center text-sm text-muted-foreground">Loading equipment…</p>}
            {assetsQuery.isError && <p className="p-6 text-center text-sm text-destructive">Could not load equipment. Close this window and try again.</p>}
            {!assetsQuery.isLoading && !assetsQuery.isError && (assetsQuery.data ?? []).length === 0 && (
              <p className="p-6 text-center text-sm text-muted-foreground">No equipment matches that search.</p>
            )}
            <div className="max-h-72 divide-y divide-border overflow-y-auto">
              {(assetsQuery.data ?? []).map((asset) => {
                const currentBuilding = buildingOf(asset.name, null, asset.location_name, asset.building);
                const checked = Boolean(selected[asset.id]);
                return (
                  <label key={asset.id} className="flex cursor-pointer items-start gap-3 p-3 hover:bg-muted/30">
                    <Checkbox
                      className="mt-0.5"
                      checked={checked}
                      onCheckedChange={() => toggleAsset(asset)}
                      aria-label={`Select ${asset.name}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-medium">{asset.name}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {asset.tag_number ? `Tag ${asset.tag_number} · ` : ""}{currentBuilding}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            {!search && (assetsQuery.data?.length ?? 0) === 60 && (
              <p className="border-t border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">Showing the first 60 assets. Search to find more.</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="assign-building-destination">Destination building</Label>
            <Select value={destination} onValueChange={setDestination}>
              <SelectTrigger id="assign-building-destination"><SelectValue placeholder="Choose a building" /></SelectTrigger>
              <SelectContent className="max-h-72">
                {buildings.options.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">RF equipment always stays in Renewable Fuels; fire-extinguisher and emergency-light equipment stays in Safety Equipment.</p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" disabled={moveAssets.isPending} onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="button" disabled={!selectedAssets.length || !destination || moveAssets.isPending} onClick={() => moveAssets.mutate()}>
            {moveAssets.isPending ? "Assigning…" : `Assign ${selectedAssets.length || ""} to ${destination}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
