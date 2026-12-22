import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, createDb, createUser } from "./harness";

describe("company building order storage", () => {
  let db: PGlite;
  let writer: string;
  let viewer: string;
  let outsider: string;
  const company = "00000000-0000-4000-8000-000000000001";
  beforeAll(async () => {
    db = await createDb();
    for (const file of ["0002_add_asset_buildings.sql", "0003_optimize_asset_building_policies.sql", "0004_asset_building_order.sql"]) {
      await db.exec(readFileSync(`drizzle/migrations/${file}`, "utf8"));
    }
    writer = await createUser(db, "building-writer@test.invalid", ["maintenance"]);
    viewer = await createUser(db, "building-viewer@test.invalid", ["viewer"]);
    outsider = await createUser(db, "building-outsider@test.invalid", ["maintenance"]);
    await db.query("INSERT INTO company_members(company_id,user_id) VALUES ($1,$2),($1,$3)", [company, writer, viewer]);
  });
  afterAll(async () => { await db.close(); });
  it("saves the selected order for an operational company member", async () => {
    await asUser(db, writer, () => db.query("SELECT set_asset_building_order(ARRAY['Admin','Headworks','New Building'])"));
    const result = await asUser(db, viewer, () => db.query<{ name: string }>("SELECT name FROM asset_buildings WHERE sort_order IS NOT NULL ORDER BY sort_order"));
    expect(result.rows.map((row) => row.name)).toEqual(["Admin", "Headworks", "New Building"]);
  });
  it("rejects read-only members and nonmembers", async () => {
    for (const user of [viewer, outsider]) {
      await expect(asUser(db, user, () => db.query("SELECT set_asset_building_order(ARRAY['Headworks','Admin'])"))).rejects.toThrow(/permission/i);
    }
  });
  it("rejects duplicates without partially changing the saved order", async () => {
    await expect(asUser(db, writer, () => db.query("SELECT set_asset_building_order(ARRAY['Admin','ADMIN'])"))).rejects.toThrow(/unique/i);
    const result = await db.query<{ sort_order: number }>("SELECT sort_order FROM asset_buildings WHERE company_id=$1 AND name='Admin'", [company]);
    expect(result.rows[0]?.sort_order).toBe(1);
  });
});