import { useState, type ReactNode } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAssetBuildings } from "@/hooks/use-asset-buildings";
import { CLASS_LABELS, PRIORITIES, prettyLabel } from "@/lib/cmms";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const EMPTY_FORM = {
  name: "",
  tag_number: "",
  building: "Headworks",
  location_name: "",
  manufacturer: "",
  model: "",
  serial_number: "",
  class: "none",
  criticality: "medium",
  notes: "",
};

export function AddEquipmentDialog({ trigger }: { trigger: ReactNode }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const buildings = useAssetBuildings(open);

  const addEquipment = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Enter an equipment name.");
      if (!form.building) throw new Error("Choose a building.");
      const { data, error } = await supabase
        .from("assets")
        .insert({
          name: form.name.trim(),
          tag_number: form.tag_number.trim() || null,
          building: form.building,
          location_name: form.location_name.trim() || null,
          manufacturer: form.manufacturer.trim() || null,
          make: form.manufacturer.trim() || null,
          model: form.model.trim() || null,
          serial_number: form.serial_number.trim() || null,
          class: form.class === "none" ? null : form.class,
          criticality: form.criticality,
          status: "operational",
          notes: form.notes.trim() || null,
        })
        .select("id, name")
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (asset) => {
      toast.success(`${asset.name} added to ${form.building}`);
      setForm(EMPTY_FORM);
      setOpen(false);
      for (const key of ["asset-navigation", "assets-all", "pm-navigation", "assign-building-assets"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
    },
    onError: (error: Error) => toast.error(error.message || "Could not add the equipment."),
  });

  const setField = (key: keyof typeof EMPTY_FORM, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!addEquipment.isPending) setOpen(nextOpen); }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] max-w-2xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Plus className="size-5 text-primary" /> Add equipment</DialogTitle>
          <DialogDescription>Enter the equipment details and choose its building. You can add specifications, photos, manuals, and PMs afterward.</DialogDescription>
        </DialogHeader>
        <form className="flex min-h-0 flex-1 flex-col overflow-hidden" onSubmit={(event) => { event.preventDefault(); addEquipment.mutate(); }}>
          <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="new-equipment-name">Equipment name</Label>
              <Input id="new-equipment-name" required placeholder="Example: Aeration Blower 5" value={form.name} onChange={(event) => setField("name", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-tag">Tag number</Label>
              <Input id="new-equipment-tag" placeholder="Optional" value={form.tag_number} onChange={(event) => setField("tag_number", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-building">Building</Label>
              <Select value={form.building} onValueChange={(value) => setField("building", value)}>
                <SelectTrigger id="new-equipment-building"><SelectValue placeholder="Choose a building" /></SelectTrigger>
                <SelectContent className="max-h-72">
                  {buildings.options.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="new-equipment-location">Location within building</Label>
              <Input id="new-equipment-location" placeholder="Example: North wall, room 2" value={form.location_name} onChange={(event) => setField("location_name", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-manufacturer">Manufacturer</Label>
              <Input id="new-equipment-manufacturer" value={form.manufacturer} onChange={(event) => setField("manufacturer", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-model">Model</Label>
              <Input id="new-equipment-model" value={form.model} onChange={(event) => setField("model", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-serial">Serial number</Label>
              <Input id="new-equipment-serial" value={form.serial_number} onChange={(event) => setField("serial_number", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-class">Equipment class</Label>
              <Select value={form.class} onValueChange={(value) => setField("class", value)}>
                <SelectTrigger id="new-equipment-class"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unclassified</SelectItem>
                  {Object.entries(CLASS_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-equipment-criticality">Criticality</Label>
              <Select value={form.criticality} onValueChange={(value) => setField("criticality", value)}>
                <SelectTrigger id="new-equipment-criticality"><SelectValue /></SelectTrigger>
                <SelectContent>{PRIORITIES.map((value) => <SelectItem key={value} value={value}>{prettyLabel(value)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="new-equipment-notes">Notes</Label>
              <Textarea id="new-equipment-notes" rows={3} placeholder="Optional" value={form.notes} onChange={(event) => setField("notes", event.target.value)} />
            </div>
          </div>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" disabled={addEquipment.isPending} onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={!form.name.trim() || !form.building || addEquipment.isPending}>{addEquipment.isPending ? "Adding…" : "Add equipment"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
