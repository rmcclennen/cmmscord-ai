/**
 * Returns the plant unit represented by an equipment name, without using the
 * asset's numeric tag as a unit number. Examples: "PC #2" and
 * "North Primary Clarifier 2" both belong to "Primary Clarifier 2".
 */
export function unitOf(name: string, building?: string): string | null {
  const patterns: Array<{ pattern: RegExp; label: string }> = [
    { pattern: /\b(?:north\s+|south\s+)?primary\s+clarifier\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Primary Clarifier" },
    { pattern: /\bpc\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Primary Clarifier" },
    { pattern: /\bfinal\s+clarifier\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Final Clarifier" },
    { pattern: /\bfc\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Final Clarifier" },
    { pattern: /\baeration\s+basin\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Aeration Basin" },
    { pattern: /\bab\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Aeration Basin" },
    { pattern: /\baeration\s+blower\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Aeration Blower" },
    { pattern: /\b(?:rotary\s+drum\s+thickener|rdt)\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "RDT" },
    { pattern: /\bcentrifuge\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Centrifuge" },
    { pattern: /\bprimary\s+digester\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Primary Digester" },
    { pattern: /\b(?:east\s+|west\s+)?digester\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Digester" },
    { pattern: /\buv\s+bank\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "UV Bank" },
    { pattern: /\buv\s+channel\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "UV Channel" },
    { pattern: /\bpump\s+station\s*(?:#|no\.?)?\s*(\d{1,2})\b/i, label: "Pump Station" },
  ];

  for (const { pattern, label } of patterns) {
    const match = name.match(pattern);
    const number = match?.[1];
    if (number) return `${label} ${Number(number)}`;
  }

  // In the Blower Building, an unqualified "Blower #1" is the same unit as
  // "Aeration Blower 1". Elsewhere, keep the generic label to avoid merging
  // unrelated blower types.
  const blower = name.match(/\bblower\s*(?:#|no\.?)?\s*(\d{1,2})\b/i);
  if (blower?.[1]) {
    return `${building === "Blower Building" ? "Aeration Blower" : "Blower"} ${Number(blower[1])}`;
  }

  return null;
}
