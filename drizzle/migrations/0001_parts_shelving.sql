CREATE TABLE public.parts_shelves (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL DEFAULT public.my_default_company_id() REFERENCES public.companies(id),
 area text NOT NULL,
 ordinal integer NOT NULL CHECK (ordinal > 0),
 label text NOT NULL,
 location text NOT NULL DEFAULT '',
 UNIQUE(company_id, area, ordinal), UNIQUE(id, company_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.parts_shelves TO authenticated;
GRANT ALL ON public.parts_shelves TO service_role;
ALTER TABLE public.parts_shelves ENABLE ROW LEVEL SECURITY;
CREATE POLICY shelves_read ON public.parts_shelves FOR SELECT TO authenticated USING (public.is_company_member(company_id));
CREATE POLICY shelves_write ON public.parts_shelves FOR ALL TO authenticated USING (public.is_company_member(company_id) AND public.can_write_operational(auth.uid())) WITH CHECK (public.is_company_member(company_id) AND public.can_write_operational(auth.uid()));
CREATE TABLE public.parts_shelf_items (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 company_id uuid NOT NULL DEFAULT public.my_default_company_id() REFERENCES public.companies(id),
 shelf_id uuid NOT NULL,
 name text NOT NULL CHECK (length(trim(name)) > 0),
 part_number text NOT NULL DEFAULT '',
 position text NOT NULL DEFAULT '',
 quantity numeric NOT NULL DEFAULT 0 CHECK (quantity >= 0),
 unit text NOT NULL DEFAULT 'ea',
 notes text NOT NULL DEFAULT '',
 FOREIGN KEY (shelf_id, company_id) REFERENCES public.parts_shelves(id, company_id) ON DELETE RESTRICT
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.parts_shelf_items TO authenticated;
GRANT ALL ON public.parts_shelf_items TO service_role;
ALTER TABLE public.parts_shelf_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY shelf_items_read ON public.parts_shelf_items FOR SELECT TO authenticated USING (public.is_company_member(company_id));
CREATE POLICY shelf_items_write ON public.parts_shelf_items FOR ALL TO authenticated USING (public.is_company_member(company_id) AND public.can_write_operational(auth.uid())) WITH CHECK (public.is_company_member(company_id) AND public.can_write_operational(auth.uid()));
CREATE INDEX shelf_items_shelf ON public.parts_shelf_items(shelf_id);
CREATE FUNCTION public.seed_parts_shelves() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.parts_shelves(company_id, area, ordinal, label)
 SELECT NEW.id, a.area, n.ordinal, 'Shelf ' || n.ordinal
 FROM (VALUES ('Headworks'), ('HSW'), ('Primary Clarifiers'), ('Digesters'), ('RDT Building'), ('Blower Building'), ('Final Lift'), ('Aeration Basins'), ('Scum Houses'), ('Final Clarifiers'), ('Disinfection / UV'), ('HVAC')) a(area)
 CROSS JOIN (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) n(ordinal);
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.seed_parts_shelves() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER seed_company_shelves AFTER INSERT ON public.companies FOR EACH ROW EXECUTE FUNCTION public.seed_parts_shelves();
INSERT INTO public.parts_shelves(company_id, area, ordinal, label)
 SELECT c.id, a.area, n.ordinal, 'Shelf ' || n.ordinal FROM public.companies c
 CROSS JOIN (VALUES ('Headworks'), ('HSW'), ('Primary Clarifiers'), ('Digesters'), ('RDT Building'), ('Blower Building'), ('Final Lift'), ('Aeration Basins'), ('Scum Houses'), ('Final Clarifiers'), ('Disinfection / UV'), ('HVAC')) a(area)
 CROSS JOIN (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) n(ordinal);