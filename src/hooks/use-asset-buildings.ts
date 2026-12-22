import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ALL_BUILDING_OPTIONS } from "@/lib/cmms";
import { orderedBuildings } from "@/lib/building-order";

/** Company buildings, with the standard plant areas first and custom names after them. */
export function useAssetBuildings(enabled = true) {
  const query = useQuery({
    queryKey: ["asset-buildings"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("asset_buildings")
        .select("id, name, sort_order")
        .order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const options = useMemo(() => {
    const standard = [...ALL_BUILDING_OPTIONS];
    const known = new Set(standard.map((name) => name.toLowerCase()));
    const custom = (query.data ?? [])
      .map((row) => row.name.trim())
      .filter((name) => name && !known.has(name.toLowerCase()))
      .sort((a, b) => a.localeCompare(b));
    return orderedBuildings([...standard, ...custom], query.data ?? []);
  }, [query.data]);

  return { ...query, options };
}
