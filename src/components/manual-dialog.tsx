import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { downloadManualFromLink } from "@/lib/manuals.functions";
import { validateManualSource } from "@/lib/manual-analysis";
import { ManualAnalysisDialog } from "@/components/manual-analysis-dialog";
import { supabase } from "@/integrations/supabase/client";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { ReactNode } from "react";

type Props = {
  trigger: ReactNode;
  assetId?: string | null;
  lockAsset?: boolean;
};

export function ManualDialog({ trigger, assetId, lockAsset }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [notes, setNotes] = useState("");
  const [asset, setAsset] = useState<string | null>(assetId ?? null);
  const [assetSearch, setAssetSearch] = useState("");
  const queryClient = useQueryClient();
  const download = useServerFn(downloadManualFromLink);
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [savedManual, setSavedManual] = useState<{
    id: string;
    title: string;
    asset_id: string | null;
  } | null>(null);

  const assetOptions = useQuery({
    queryKey: ["asset-options", assetSearch],
    enabled: open && !lockAsset,
    queryFn: async () => {
      let query = supabase.from("assets").select("id, name").order("name").limit(25);
      if (assetSearch.trim()) query = query.ilike("name", `%${assetSearch.trim()}%`);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  const create = useMutation({
    mutationFn: async () => {
      const validation = validateManualSource(title, fileUrl, file);
      if (validation) throw new Error(validation);
      if (!file) {
        const response = await download({
          data: {
            title: title.trim(),
            url: fileUrl.trim(),
            assetId: asset,
            manufacturer: manufacturer.trim(),
            notes: notes.trim(),
          },
        });
        if (!response.downloaded)
          toast.warning(
            "Manual link saved. The website did not allow a file download; upload the PDF if needed.",
          );
        if (!response.manual) throw new Error("Manual could not be saved.");
        return response.manual;
      }
      const { data: userData, error: authError } = await supabase.auth.getUser();
      if (authError || !userData.user)
        throw new Error("Please sign in again before adding a manual.");
      const extension =
        file.name
          .split(".")
          .pop()
          ?.replace(/[^a-z0-9]/gi, "") || "pdf";
      const path = `${asset || userData.user.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("manual-files")
        .upload(path, file, { contentType: file.type || "application/pdf" });
      if (uploadError) throw new Error(`File could not be uploaded: ${uploadError.message}`);
      const { data: signed, error: signedError } = await supabase.storage
        .from("manual-files")
        .createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (signedError || !signed)
        throw new Error("The uploaded manual could not be opened. Please try again.");
      const { data: manual, error } = await supabase
        .from("manuals")
        .insert({
          title: title.trim(),
          file_url: signed.signedUrl,
          kind: "upload",
          asset_id: asset,
          manufacturer: manufacturer.trim() || null,
          notes: notes.trim() || null,
          added_by: userData.user.id,
        })
        .select("id,title,asset_id")
        .single();
      if (error) throw new Error(`Manual could not be saved: ${error.message}`);
      return manual;
    },
    onSuccess: (manual) => {
      toast.success("Manual added");
      queryClient.invalidateQueries({ queryKey: ["manuals"] });
      queryClient.invalidateQueries({ queryKey: ["asset-manuals"] });
      setOpen(false);
      setSavedManual(manual);
      setTitle("");
      setFileUrl("");
      setManufacturer("");
      setNotes("");
      setFile(null);
      setValidationError(null);
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!create.isPending) {
            setOpen(value);
            setValidationError(null);
            create.reset();
          }
        }}
      >
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add manual</DialogTitle>
            <DialogDescription>
              Upload a manual or paste its link. After saving, choose what AI should pull from it.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="man-title">Title</Label>
              <Input
                id="man-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Gorman-Rupp T Series O&M Manual"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="man-url">Document link</Label>
              <Input
                id="man-url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://manufacturer.com/manual.pdf"
              />
              <p className="text-xs text-muted-foreground">
                Paste a public PDF link. We will save a copy when the website allows it.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="man-file">Or upload a manual</Label>
              <Input
                id="man-file"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground">
                Up to 50 MB. If a file is chosen, it is used instead of the link.
              </p>
            </div>
            {!lockAsset && (
              <div className="space-y-1.5">
                <Label htmlFor="man-asset">Attach to asset</Label>
                <Input
                  id="man-asset"
                  value={assetSearch}
                  onChange={(e) => setAssetSearch(e.target.value)}
                  placeholder="Search assets…"
                />
                <Select value={asset ?? ""} onValueChange={setAsset}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an asset (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {(assetOptions.data ?? []).map((a) => (
                      <SelectItem key={a.id} value={a.id}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="man-make">Manufacturer</Label>
              <Input
                id="man-make"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="Schwing Bioset"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="man-notes">Notes</Label>
              <Textarea
                id="man-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Revision, section of interest, model coverage…"
              />
            </div>
          </div>
          {(validationError || create.error) && (
            <p role="alert" className="text-sm text-destructive">
              {validationError || create.error?.message}
            </p>
          )}
          {create.isPending && (
            <p role="status" className="text-sm">
              Saving your manual… This may take a moment while the file downloads.
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={create.isPending} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={create.isPending}
              onClick={() => {
                const error = validateManualSource(title, fileUrl, file);
                setValidationError(error);
                if (!error) create.mutate();
              }}
            >
              {create.isPending ? "Saving…" : "Add manual"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {savedManual && (
        <ManualAnalysisDialog
          key={savedManual.id}
          manual={savedManual}
          onClose={() => setSavedManual(null)}
        />
      )}
    </>
  );
}
