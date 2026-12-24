import { z } from "zod";
import { assertPublicHttpUrl } from "./url-guard";

export const MAX_MANUAL_BYTES = 50 * 1024 * 1024;
export function isSupportedManualSize(size: number): boolean {
  return size > 0 && size <= MAX_MANUAL_BYTES;
}

export const MANUAL_EXTRACTIONS = [
  { value: "pms", label: "PM tasks and maintenance intervals" },
  { value: "parts", label: "Parts and part numbers" },
  { value: "specs", label: "Equipment specifications and lubrication" },
  { value: "safety", label: "Safety and lockout instructions" },
  { value: "troubleshooting", label: "Troubleshooting and repair steps" },
] as const;
export const extractionSchema = z.enum(["pms", "parts", "specs", "safety", "troubleshooting"]);
export type ManualExtraction = z.infer<typeof extractionSchema>;
export const manualAnalysisSchema = z.object({
  sections: z.array(z.object({ category: extractionSchema, findings: z.array(z.string()) })),
  pms: z.array(
    z.object({
      task: z.string(),
      frequency: z.enum([
        "Weekly",
        "Monthly",
        "Quarterly",
        "Semi-Annually",
        "Annually",
        "Bi-Annually",
      ]),
      interval_days: z.number().positive(),
      priority: z.enum(["high", "medium", "low"]),
      category: z.enum([
        "Lubrication",
        "Mechanical Seal",
        "Electrical / Motor",
        "Vibration / Alignment",
        "General Inspection",
      ]),
      estimated_hours: z.number().nonnegative(),
      instructions: z.string(),
      safety_notes: z.string(),
    }),
  ),
});
export type ManualAnalysis = z.infer<typeof manualAnalysisSchema>;
export function selectedManualAnalysis(
  result: ManualAnalysis,
  selections: ManualExtraction[],
): ManualAnalysis {
  return {
    sections: result.sections.filter((s) => selections.includes(s.category)),
    pms: selections.includes("pms") ? result.pms : [],
  };
}
export function validateManualSource(
  title: string,
  url: string,
  file: { size: number } | null,
): string | null {
  if (!title.trim()) return "Enter a title for the manual.";
  if (file) return isSupportedManualSize(file.size) ? null : "Choose a nonempty file up to 50 MB.";
  if (!url.trim()) return "Paste a document link or choose a file to upload.";
  try {
    assertPublicHttpUrl(url.trim());
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : "Enter a valid document link.";
  }
}
