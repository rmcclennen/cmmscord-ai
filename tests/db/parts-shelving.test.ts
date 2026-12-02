import { beforeAll, afterAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, createDb, createUser } from "./harness";

describe("parts shelf storage", () => {
  let db: PGlite;
  let writer: string;
  let viewer: string;
  let outsider: string;
  let shelfId: string;
  const company = "00000000-0000-4000-8000-000000000001";
  beforeAll(async () => {
    db = await createDb();
    await db.exec(readFileSync("drizzle/migrations/0001_parts_shelving.sql", "utf8"));
    writer = await createUser(db, "shelf-writer@test.invalid", ["maintenance"]);
    viewer = await createUser(db, "shelf-viewer@test.invalid", ["viewer"]);
    outsider = await createUser(db, "shelf-outsider@test.invalid", ["maintenance"]);
    await db.query("INSERT INTO company_members(company_id,user_id) VALUES ($1,$2),($1,$3)", [company, writer, viewer]);
    const shelf = await db.query<{ id: string }>("SELECT id FROM parts_shelves WHERE company_id=$1 AND area='Headworks' AND ordinal=1", [company]);
    const row = shelf.rows[0];
    if (!row) throw new Error("Missing seeded shelf");
    shelfId = row.id;
  });
  afterAll(async () => { await db.close(); });
  it("seeds exactly eight shelves for each of twelve areas", async () => {
    const result = await db.query<{ area: string; count: number }>("SELECT area,count(*)::int AS count FROM parts_shelves WHERE company_id=$1 GROUP BY area", [company]);
    expect(result.rows).toHaveLength(12);
    expect(result.rows.every((row) => row.count === 8)).toBe(true);
  });
  it("allows operational staff to save shelf numbers and item positions and quantities", async () => {
    await asUser(db, writer, async () => {
      await db.query("UPDATE parts_shelves SET label='HW-01' WHERE id=$1", [shelfId]);
      await db.query("INSERT INTO parts_shelf_items(shelf_id,name,position,quantity) VALUES ($1,'Bearing','Bin A2',4)", [shelfId]);
      await db.query("UPDATE parts_shelf_items SET quantity=12 WHERE shelf_id=$1", [shelfId]);
      const result = await db.query<{ position: string; quantity: string }>("SELECT position,quantity FROM parts_shelf_items WHERE shelf_id=$1", [shelfId]);
      expect(result.rows[0]?.position).toBe("Bin A2");
      expect(Number(result.rows[0]?.quantity)).toBe(12);
    });
  });
  it("lets viewers read but not edit shelves", async () => {
    const read = await asUser(db, viewer, () => db.query("SELECT id FROM parts_shelves"));
    expect(read.rows).toHaveLength(96);
    const update = await asUser(db, viewer, () => db.query("UPDATE parts_shelves SET label='changed' WHERE id=$1", [shelfId]));
    expect(update.affectedRows).toBe(0);
  });
  it("prevents nonmembers from reading or adding plant shelf items", async () => {
    const read = await asUser(db, outsider, () => db.query("SELECT id FROM parts_shelves"));
    expect(read.rows).toHaveLength(0);
    await expect(asUser(db, outsider, () => db.query("INSERT INTO parts_shelf_items(company_id,shelf_id,name) VALUES ($1,$2,'Unauthorized')", [company, shelfId]))).rejects.toThrow(/row-level security/i);
  });
  it("prevents deleting shelves that still contain stock", async () => {
    await expect(asUser(db, writer, () => db.query("DELETE FROM parts_shelves WHERE id=$1", [shelfId]))).rejects.toThrow(/foreign key/i);
  });
});