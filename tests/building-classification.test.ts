import { describe, expect, it } from "vitest";
import { buildingOf, systemOf } from "../src/lib/cmms";

describe("safety equipment building classification", () => {
  it("groups fire ext labels under Safety Equipment despite saved buildings", () => {
    expect(buildingOf("Headworks Fire Ext 1", null, null, "Headworks")).toBe("Safety Equipment");
    expect(buildingOf("Fire Extinguisher 2", null, null, "Admin")).toBe("Safety Equipment");
    expect(buildingOf("Equipment", "Inspect fire ext", null, "UV Building")).toBe("Safety Equipment");
  });
  it("groups emergency lights under Safety Equipment despite saved buildings", () => {
    expect(buildingOf("Emergency Light 1", null, null, "RDT Building")).toBe("Safety Equipment");
    expect(buildingOf(null, "Test Emergency Lights", null, "Admin")).toBe("Safety Equipment");
    expect(systemOf("Emergency Light 1", "Safety Equipment")).toBe("Safety & Life Protection System");
  });
  it("preserves the RF classification priority", () => {
    expect(buildingOf("RF Fire Ext", null, null, "Admin")).toBe("Renewable Fuels");
    expect(buildingOf("RF Emergency Light", null, null, "Admin")).toBe("Renewable Fuels");
  });
  it("leaves other equipment in its saved building", () => {
    expect(buildingOf("Emergency Pump", null, null, "Headworks")).toBe("Headworks");
  });
});

describe("primary digester building classification", () => {
  it.each([
    ["010036 - Primary Digester 1 Recirculation Pump", "West Digester"],
    ["020033 - Primary Digester #2 Mixer A Motor", "West Digester"],
    ["010038 - Primary Digester 3 Recirculation Pump", "East Digester"],
    ["040113 - Primary Digester #4 Mixer C Service Switch", "East Digester"],
  ])("places %s in %s", (name, expected) => {
    expect(buildingOf(name, null, null, "Other / Unassigned")).toBe(expected);
  });

  it("uses the primary digester number over a conflicting saved building", () => {
    expect(buildingOf("Primary Digester #2 Mixer", null, null, "East Digester")).toBe("West Digester");
    expect(buildingOf("Primary Digester #4 Mixer", null, null, "West Digester")).toBe("East Digester");
  });
});

describe("centrifuge building classification", () => {
  it.each([
    ["020151 - Centrifuge #1 - Motor 1", "Headworks"],
    ["150013 - Centrifuge #1", "Headworks"],
    ["Centrifuge Room", "Headworks"],
  ])("places %s in %s", (name, expected) => {
    expect(buildingOf(name, null, null, "Other / Unassigned")).toBe(expected);
    expect(buildingOf(name, null, null, null)).toBe(expected);
  });

  it("keeps the centrifuge dewatering system under Headworks", () => {
    expect(systemOf("020151 - Centrifuge #1 - Motor 1", "Headworks")).toBe(
      "Centrifuge Dewatering System",
    );
  });

  it("yields to a building someone assigned on purpose", () => {
    expect(buildingOf("Centrifuge #2", null, null, "RDT Building")).toBe("RDT Building");
  });
});
