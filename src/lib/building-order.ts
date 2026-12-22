import { ALL_BUILDING_OPTIONS } from "@/lib/cmms";

export function orderedBuildings(names: string[], saved: { name: string; sort_order: number | null }[]) {
  const positions = new Map(saved.filter((row) => row.sort_order !== null).map((row) => [row.name, row.sort_order!]));
  return [...new Set(names)].sort((a, b) => {
    const position = (positions.get(a) ?? Number.MAX_SAFE_INTEGER) - (positions.get(b) ?? Number.MAX_SAFE_INTEGER);
    if (position) return position;
    const ia = ALL_BUILDING_OPTIONS.indexOf(a), ib = ALL_BUILDING_OPTIONS.indexOf(b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b);
  });
}

export function moveBuilding(names: string[], name: string, direction: -1 | 1) {
  const next = [...names];
  const index = next.indexOf(name), target = index + direction;
  const current = next[index], adjacent = next[target];
  if (index < 0 || current === undefined || adjacent === undefined) return next;
  next[index] = adjacent;
  next[target] = current;
  return next;
}