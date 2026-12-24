import { describe, expect, it } from "vitest";
import { unitOf } from "../src/lib/asset-unit";

describe("equipment unit grouping", () => {
  it.each([
    ["020081 - North Primary Clarifier #1 Influent Drive Motor", "Primary Clarifier 1"],
    ["Primary Clarifier 2 Cross Collector Motor", "Primary Clarifier 2"],
    ["PC #2 Sludge Pump", "Primary Clarifier 2"],
    ["PC2 Effluent Motor", "Primary Clarifier 2"],
    ["020138 - Final Clarifier #1 Drive Motor", "Final Clarifier 1"],
    ["050038 - Aeration Basin #1", "Aeration Basin 1"],
    ["040128 - Aeration Basin 1 Mixer A Disconnect", "Aeration Basin 1"],
    ["AB #4 Mixer", "Aeration Basin 4"],
    ["020046 - Aeration Blower 1 - Motor", "Aeration Blower 1"],
    ["RDT #2 Drive Motor", "RDT 2"],
    ["Rotary Drum Thickener 3 Gearbox", "RDT 3"],
    ["010036 - Primary Digester 1 Recirculation Pump", "Primary Digester 1"],
    ["020036 - Primary Digester #3 Mixer A Motor", "Primary Digester 3"],
    ["020151 - Centrifuge #1 - Motor 1", "Centrifuge 1"],
    ["150015 - Centrifuge #3", "Centrifuge 3"],
  ])("groups %s", (name, expected) => {
    expect(unitOf(name)).toBe(expected);
  });

  it("uses the building to unify generic aeration blower names", () => {
    expect(unitOf("040121 - Blower #1 Influent Valve Actuator Disconnect", "Blower Building"))
      .toBe("Aeration Blower 1");
  });

  it("does not mistake asset tags or unnumbered equipment for units", () => {
    expect(unitOf("040037 - Primary Clarifier Receptacle Local Electrical Disconnect")).toBeNull();
    expect(unitOf("Aeration Basin Make Up Air Unit 7")).toBeNull();
    expect(unitOf("Primary Clarifier Diversion Gate")).toBeNull();
  });
});
