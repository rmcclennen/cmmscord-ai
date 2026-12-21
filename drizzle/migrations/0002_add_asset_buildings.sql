CREATE TABLE public.asset_buildings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL DEFAULT public.my_default_company_id() REFERENCES public.companies(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX asset_buildings_company_name_key ON public.asset_buildings (company_id, lower(btrim(name)));

GRANT SELECT, INSERT, UPDATE ON public.asset_buildings TO authenticated;
GRANT ALL ON public.asset_buildings TO service_role;

ALTER TABLE public.asset_buildings ENABLE ROW LEVEL SECURITY;

CREATE POLICY asset_buildings_read ON public.asset_buildings
  FOR SELECT TO authenticated
  USING (public.is_company_member(company_id));

CREATE POLICY asset_buildings_insert ON public.asset_buildings
  FOR INSERT TO authenticated
  WITH CHECK (public.is_company_member(company_id) AND public.can_write_operational(auth.uid()));

CREATE POLICY asset_buildings_update ON public.asset_buildings
  FOR UPDATE TO authenticated
  USING (public.is_company_member(company_id) AND public.can_write_operational(auth.uid()))
  WITH CHECK (public.is_company_member(company_id) AND public.can_write_operational(auth.uid()));

CREATE TRIGGER asset_buildings_updated_at
  BEFORE UPDATE ON public.asset_buildings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.asset_buildings (company_id, name)
SELECT c.id, b.name
FROM public.companies c
CROSS JOIN (VALUES
  ('Headworks'), ('East Digester'), ('West Digester'), ('Primary Clarifiers'),
  ('Final Clarifiers'), ('Blower Building'), ('Final Lift'), ('Aeration Basins 1–6'),
  ('UV Building'), ('Non-Potable Building'), ('Admin'), ('RDT Building'),
  ('Renewable Fuels'), ('Safety Equipment'), ('Other / Unassigned')
) AS b(name)
ON CONFLICT DO NOTHING;