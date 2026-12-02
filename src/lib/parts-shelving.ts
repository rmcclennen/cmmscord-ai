import { z } from "zod";

export const SHELF_AREAS = [
  "Headworks", "HSW", "Primary Clarifiers", "Digesters", "RDT Building",
  "Blower Building", "Final Lift", "Aeration Basins", "Scum Houses",
  "Final Clarifiers", "Disinfection / UV", "HVAC",
] as const;

export const INITIAL_SHELVES_PER_AREA = 8;
export const shelfItemSchema = z.object({
  shelf_id: z.string().uuid(),
  name: z.string().trim().min(1, "Enter a part name."),
  part_number: z.string().trim(),
  position: z.string().trim(),
  quantity: z.coerce.number().finite().min(0, "Quantity cannot be negative."),
  unit: z.string().trim().min(1, "Enter a unit."),
  notes: z.string().trim(),
});
/** Buildings shown in the shelving sidebar: default order first, then added ones alphabetically. */
export function shelfAreasFrom(shelves: { area: string }[]): string[] {
  const present = new Set(shelves.map((s) => s.area));
  const defaults = SHELF_AREAS.filter((a) => present.has(a));
  const extra = [...present].filter((a) => !(SHELF_AREAS as readonly string[]).includes(a)).sort((a, b) => a.localeCompare(b));
  return [...defaults, ...extra];
}
