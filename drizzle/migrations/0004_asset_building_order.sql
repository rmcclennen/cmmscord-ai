ALTER TABLE public.asset_buildings ADD COLUMN sort_order integer;
CREATE INDEX asset_buildings_company_order_idx ON public.asset_buildings(company_id, sort_order);
CREATE FUNCTION public.set_asset_building_order(building_names text[]) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE company uuid := public.my_default_company_id();
BEGIN
 IF company IS NULL OR NOT public.is_company_member(company) OR NOT public.can_write_operational((select auth.uid())) THEN RAISE EXCEPTION 'You do not have permission to reorder buildings'; END IF;
 IF cardinality(building_names) IS NULL OR cardinality(building_names) < 1 OR cardinality(building_names) > 500 THEN RAISE EXCEPTION 'Invalid building list'; END IF;
 IF EXISTS (SELECT 1 FROM unnest(building_names) n WHERE n IS NULL OR char_length(btrim(n)) NOT BETWEEN 1 AND 120) OR (SELECT count(DISTINCT lower(btrim(n))) FROM unnest(building_names) n) <> cardinality(building_names) THEN RAISE EXCEPTION 'Building names must be unique and nonempty'; END IF;
 INSERT INTO public.asset_buildings(company_id, name, sort_order)
 SELECT company, btrim(n), position::integer FROM unnest(building_names) WITH ORDINALITY AS names(n, position)
 ON CONFLICT (company_id, lower(btrim(name))) DO UPDATE SET sort_order = excluded.sort_order;
END;
$$;
REVOKE ALL ON FUNCTION public.set_asset_building_order(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_asset_building_order(text[]) TO authenticated;