import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { moveBuilding } from "@/lib/building-order";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function ReorderBuildingsDialog({ names, disabled }: { names: string[]; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("set_asset_building_order", { building_names: order });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["asset-buildings"] });
      setOpen(false);
      toast.success("Building order saved");
    },
    onError: () => toast.error("Could not save building order. Please try again."),
  });
  return <Dialog open={open} onOpenChange={(next) => { if (save.isPending) return; if (next) setOrder([...names]); setOpen(next); }}>
    <DialogTrigger asChild><Button variant="outline" size="sm" disabled={disabled}>Rearrange buildings</Button></DialogTrigger>
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>Rearrange buildings</DialogTitle><DialogDescription>Move buildings up or down. The saved order applies to Assets and PM Schedule for your company. Equipment stays in its building.</DialogDescription></DialogHeader>
      <ol aria-label="Building order" className="max-h-[60dvh] space-y-2 overflow-y-auto">
        {order.map((name, index) => <li key={name} className="flex items-center gap-2 rounded-md border border-border p-2">
          <span className="min-w-0 flex-1 break-words text-sm">{name}</span>
          <Button variant="outline" size="icon" className="size-8 shrink-0" aria-label={`Move ${name} up`} disabled={index === 0 || save.isPending} onClick={() => setOrder((prev) => moveBuilding(prev, name, -1))}><ArrowUp className="size-4" /></Button>
          <Button variant="outline" size="icon" className="size-8 shrink-0" aria-label={`Move ${name} down`} disabled={index === order.length - 1 || save.isPending} onClick={() => setOrder((prev) => moveBuilding(prev, name, 1))}><ArrowDown className="size-4" /></Button>
        </li>)}
      </ol>
      <DialogFooter><Button variant="outline" disabled={save.isPending} onClick={() => setOpen(false)}>Cancel</Button><Button disabled={save.isPending || order.length === 0} onClick={() => save.mutate()}>{save.isPending ? "Saving…" : "Save order"}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}