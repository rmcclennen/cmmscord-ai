import { describe, expect, it } from "vitest";
import { INITIAL_SHELVES_PER_AREA, SHELF_AREAS, shelfItemSchema } from "../src/lib/parts-shelving";

describe("parts shelving", () => {
  it("starts with eight shelves in each requested area", () => {
    expect(INITIAL_SHELVES_PER_AREA).toBe(8);
    expect(SHELF_AREAS).toEqual(["Headworks", "HSW", "Primary Clarifiers", "Digesters", "RDT Building", "Blower Building", "Final Lift", "Aeration Basins", "Scum Houses", "Final Clarifiers", "Disinfection / UV", "HVAC"]);
  });
  const item = { shelf_id: "00000000-0000-4000-8000-000000000001", name: "Bearing", part_number: "6308", position: "Bin A2", quantity: 4, unit: "ea", notes: "" };
  it("retains the selected location and editable item quantity", () => {
    expect(shelfItemSchema.parse(item)).toMatchObject({ position: "Bin A2", quantity: 4 });
    expect(shelfItemSchema.parse({ ...item, quantity: 12 }).quantity).toBe(12);
  });
  it("rejects negative stock quantities", () => {
    expect(shelfItemSchema.safeParse({ ...item, quantity: -1 }).success).toBe(false);
  });
});
import { shelfAreasFrom } from "@/lib/parts-shelving";
describe("shelfAreasFrom", () => {
  it("keeps default order and appends added buildings", () => {
    expect(shelfAreasFrom([{ area: "Zeta Shop" }, { area: "HSW" }, { area: "Headworks" }, { area: "Annex" }])).toEqual(["Headworks", "HSW", "Annex", "Zeta Shop"]);
  });
});
