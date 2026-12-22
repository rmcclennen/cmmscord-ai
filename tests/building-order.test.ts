import { describe, expect, it } from "vitest";
import { moveBuilding, orderedBuildings } from "../src/lib/building-order";

describe("building list order", () => {
  it("moves a building up without changing building names", () => {
    expect(moveBuilding(["Headworks", "Admin", "UV Building"], "Admin", -1)).toEqual(["Admin", "Headworks", "UV Building"]);
  });
  it("moves a building down", () => {
    expect(moveBuilding(["Headworks", "Admin", "UV Building"], "Admin", 1)).toEqual(["Headworks", "UV Building", "Admin"]);
  });
  it("does not move beyond either end", () => {
    const names = ["Headworks", "Admin"];
    expect(moveBuilding(names, "Headworks", -1)).toEqual(names);
    expect(moveBuilding(names, "Admin", 1)).toEqual(names);
  });
  it("uses saved company order before default order and keeps new buildings", () => {
    expect(orderedBuildings(["Headworks", "Admin", "New Building"], [{ name: "Admin", sort_order: 1 }, { name: "Headworks", sort_order: 2 }])).toEqual(["Admin", "Headworks", "New Building"]);
  });
});