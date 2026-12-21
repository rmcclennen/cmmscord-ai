DROP POLICY asset_buildings_insert ON public.asset_buildings;
CREATE POLICY asset_buildings_insert ON public.asset_buildings
  FOR INSERT TO authenticated
  WITH CHECK (public.is_company_member(company_id) AND public.can_write_operational((select auth.uid())));

DROP POLICY asset_buildings_update ON public.asset_buildings;
CREATE POLICY asset_buildings_update ON public.asset_buildings
  FOR UPDATE TO authenticated
  USING (public.is_company_member(company_id) AND public.can_write_operational((select auth.uid())))
  WITH CHECK (public.is_company_member(company_id) AND public.can_write_operational((select auth.uid())));