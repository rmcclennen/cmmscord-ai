import { describe, expect, it } from "vitest";
import {
  isSupportedManualSize,
  MAX_MANUAL_BYTES,
  validateManualSource,
  selectedManualAnalysis,
  type ManualAnalysis,
} from "../src/lib/manual-analysis";

describe("manual adding", () => {
  it("requires a title and either a file or a valid public link", () => {
    expect(validateManualSource("", "https://example.com/manual.pdf", null)).toBe(
      "Enter a title for the manual.",
    );
    expect(validateManualSource("Manual", "", null)).toBe(
      "Paste a document link or choose a file to upload.",
    );
    expect(validateManualSource("Manual", "not a link", null)).not.toBeNull();
    expect(validateManualSource("Manual", "https://example.com/manual.pdf", null)).toBeNull();
    expect(validateManualSource("Manual", "", { size: 1000 })).toBeNull();
  });
  it("accepts manuals above the old 18 MB limit through 50 MB", () => {
    for (const size of [19 * 1024 * 1024, MAX_MANUAL_BYTES]) {
      expect(isSupportedManualSize(size)).toBe(true);
      expect(validateManualSource("Manual", "", { size })).toBeNull();
    }
    expect(isSupportedManualSize(MAX_MANUAL_BYTES + 1)).toBe(false);
    expect(isSupportedManualSize(0)).toBe(false);
  });
  it("rejects empty and oversized uploads", () => {
    expect(validateManualSource("Manual", "", { size: 0 })).not.toBeNull();
    expect(validateManualSource("Manual", "", { size: 51 * 1024 * 1024 })).not.toBeNull();
  });
  it("does not download private network links", () => {
    expect(validateManualSource("Manual", "http://127.0.0.1/manual.pdf", null)).not.toBeNull();
  });
});
describe("manual AI selections", () => {
  const result: ManualAnalysis = {
    sections: [
      { category: "parts", findings: ["Seal 123"] },
      { category: "safety", findings: ["Lockout required"] },
    ],
    pms: [
      {
        task: "Inspect",
        frequency: "Monthly",
        interval_days: 30,
        priority: "medium",
        category: "General Inspection",
        estimated_hours: 0,
        instructions: "Inspect seal",
        safety_notes: "Lockout",
      },
    ],
  };
  it("returns only requested sections and no unrequested PM tasks", () => {
    expect(selectedManualAnalysis(result, ["parts"])).toEqual({
      sections: [result.sections[0]],
      pms: [],
    });
  });
  it("keeps PMs only when the person requests them", () => {
    expect(selectedManualAnalysis(result, ["pms", "safety"])).toEqual({
      sections: [result.sections[1]],
      pms: result.pms,
    });
  });
});
