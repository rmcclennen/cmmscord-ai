import { useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Building2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSessionUser } from "@/hooks/use-session-user";
import { useAssetBuildings } from "@/hooks/use-asset-buildings";
import { Button } from "@/components/ui/button";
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

export function AddBuildingDialog({ trigger }: { trigger: ReactNode }) {
  const queryClient = useQueryClient();
  const { user } = useSessionUser();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const buildings = useAssetBuildings(open);

  const addBuilding = useMutation({
    mutationFn: async () => {
      const trimmed = name.trim();
      if (!trimmed) throw new Error("Enter a building name.");
      if (buildings.options.some((option) => option.toLowerCase() === trimmed.toLowerCase())) {
        throw new Error("That building already exists.");
      }
      const { data, error } = await supabase
        .from("asset_buildings")
        .insert({ name: trimmed, created_by: user?.id ?? null })
        .select("id, name")
        .single();
      if (error) {
        if (error.code === "23505") throw new Error("That building already exists.");
        throw error;
      }
      return data;
    },
    onSuccess: (building) => {
      toast.success(`${building.name} added to Assets`);
      setName("");
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["asset-buildings"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not add the building."),
  });

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!addBuilding.isPending) setOpen(nextOpen); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Building2 className="size-5 text-primary" /> Add a building</DialogTitle>
          <DialogDescription>Create a building or plant area. It will appear on the left side of Assets, even before equipment is added.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => { event.preventDefault(); addBuilding.mutate(); }} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-building-name">Building name</Label>
            <Input id="new-building-name" autoFocus maxLength={120} placeholder="Example: East Pump Station" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={addBuilding.isPending} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={!name.trim() || addBuilding.isPending}>{addBuilding.isPending ? "Adding…" : "Add building"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
