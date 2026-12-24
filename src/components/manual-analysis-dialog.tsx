import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { analyzeSavedManual } from "@/lib/manual-analysis.functions";
import { addScannedPmsToSchedule } from "@/lib/manuals.functions";
import {
  MANUAL_EXTRACTIONS,
  type ManualExtraction,
  type ManualAnalysis,
} from "@/lib/manual-analysis";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function ManualAnalysisDialog({
  manual,
  onClose,
}: {
  manual: { id: string; title: string; asset_id: string | null };
  onClose: () => void;
}) {
  const [selections, setSelections] = useState<ManualExtraction[]>([]);
  const [excerpt, setExcerpt] = useState("");
  const [result, setResult] = useState<ManualAnalysis | null>(null);
  const [selectedPms, setSelectedPms] = useState<number[]>([]);
  const [added, setAdded] = useState(false);
  const queryClient = useQueryClient();
  const analyze = useServerFn(analyzeSavedManual);
  const add = useServerFn(addScannedPmsToSchedule);
  const scan = useMutation({
    mutationFn: () => analyze({ data: { manualId: manual.id, selections, excerpt } }),
    onSuccess: (data) => {
      setResult(data);
      setSelectedPms(data.pms.map((_, i) => i));
      queryClient.invalidateQueries({ queryKey: ["manuals"] });
      queryClient.invalidateQueries({ queryKey: ["asset-manuals"] });
    },
  });
  const addPms = useMutation({
    mutationFn: () => {
      if (!manual.asset_id) throw new Error("Attach the manual to equipment first.");
      return add({
        data: {
          assetId: manual.asset_id,
          pms: (result?.pms ?? [])
            .filter((_, i) => selectedPms.includes(i))
            .map((p) => ({
              ...p,
              instructions: `${p.instructions}\n\n${p.safety_notes}\nSource: ${manual.title}; reviewed AI extraction.`,
            })),
        },
      });
    },
    onSuccess: (data) => {
      setAdded(true);
      toast.success(`Added ${data.count} PM tasks`);
      for (const key of ["pms", "pm_schedules", "active-pm-schedules", "asset", "pm-navigation"])
        queryClient.invalidateQueries({ queryKey: [key] });
    },
  });
  const busy = scan.isPending || addPms.isPending;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>What should AI pull from this manual?</DialogTitle>
          <DialogDescription>
            {manual.title} is saved. Choose what to extract, or close to keep the manual without
            scanning.
          </DialogDescription>
        </DialogHeader>
        {!result && (
          <>
            <div className="space-y-3">
              {MANUAL_EXTRACTIONS.map((option) => (
                <div key={option.value} className="flex items-center gap-3">
                  <Checkbox
                    id={`extract-${option.value}`}
                    disabled={busy}
                    checked={selections.includes(option.value)}
                    onCheckedChange={(checked) =>
                      setSelections((prev) =>
                        checked ? [...prev, option.value] : prev.filter((v) => v !== option.value),
                      )
                    }
                  />
                  <Label htmlFor={`extract-${option.value}`}>{option.label}</Label>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <Label htmlFor="analysis-excerpt">Manual excerpt (optional)</Label>
              <Textarea
                id="analysis-excerpt"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                disabled={busy}
                placeholder="If the website blocks reading, paste the relevant manual pages here."
                maxLength={30000}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              AI reads the saved PDF/image or your excerpt, not guesses from the equipment name.
              PDFs for analysis must be under 18 MB. Check results against the manual before use.
            </p>
          </>
        )}
        {scan.error && (
          <p role="alert" className="text-sm text-destructive">
            {scan.error.message}
          </p>
        )}
        {scan.isPending && (
          <p role="status">
            Reading your manual and extracting the selected information… Your manual is already
            saved.
          </p>
        )}
        {result && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Results saved in the manual notes. Review against the original manual before use.
              Parts and equipment are not added automatically.
            </p>
            {result.sections.map((section) => (
              <section key={section.category} className="rounded-lg border p-3 space-y-2">
                <h3 className="font-semibold">
                  {MANUAL_EXTRACTIONS.find((o) => o.value === section.category)?.label}
                </h3>
                <ul className="list-disc pl-5 text-sm space-y-2">
                  {section.findings.map((finding, i) => (
                    <li key={i} className="whitespace-pre-wrap">
                      {finding}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {result.pms.map((pm, i) => (
              <div key={i} className="rounded-lg border p-3 space-y-2">
                <div className="flex gap-3 items-start">
                  <Checkbox
                    id={`review-pm-${i}`}
                    disabled={added || busy}
                    checked={selectedPms.includes(i)}
                    onCheckedChange={(checked) =>
                      setSelectedPms((prev) =>
                        checked ? [...prev, i] : prev.filter((n) => n !== i),
                      )
                    }
                  />
                  <Label htmlFor={`review-pm-${i}`}>
                    {pm.task} — every {pm.interval_days} days
                  </Label>
                </div>
                <p className="text-sm whitespace-pre-wrap">{pm.instructions}</p>
                {pm.safety_notes && <p className="text-sm">Safety: {pm.safety_notes}</p>}
              </div>
            ))}
            {result.pms.length > 0 && !manual.asset_id && (
              <p className="text-sm">
                Attach this manual to equipment in Manuals before adding PM tasks.
              </p>
            )}
            {addPms.error && (
              <p role="alert" className="text-sm text-destructive">
                {addPms.error.message}
              </p>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            {result ? "Done" : "Keep manual without AI"}
          </Button>
          {!result && (
            <Button disabled={!selections.length || busy} onClick={() => scan.mutate()}>
              {scan.isPending ? "Analyzing…" : "Extract selected information"}
            </Button>
          )}
          {result && result.pms.length > 0 && manual.asset_id && (
            <Button disabled={!selectedPms.length || busy || added} onClick={() => addPms.mutate()}>
              {added
                ? "PM tasks added"
                : addPms.isPending
                  ? "Adding…"
                  : `Add ${selectedPms.length} selected PMs to schedule`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
