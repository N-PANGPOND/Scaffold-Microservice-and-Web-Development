import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { app } from "../src/app";
import { db } from "../src/db/client";
import { eq } from "drizzle-orm";
import { products} from "../src/db/schema";

async function clearProducts() {
  db.delete(products).run();
}

function jsonRequest(
  path: string,
  method: "GET" | "POST" | "PUT" | "DELETE",
  body?: unknown
) {
  return new Request(`http://localhost${path}`, {
    method,
    headers: body !== undefined ? { "content-type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

describe("Products CRUD API", () => {
  beforeEach(async () => {
    await clearProducts();
  });

  afterEach(async () => {
    await clearProducts();
  });

  test("ไม่มีข้อมูล → ได้ array ว่าง และอ่าน B02, A01 → ได้เรียง A01, B02", async () => {
    const emptyRes = await app.handle(jsonRequest("/products", "GET"));
    expect(emptyRes.status).toBe(200);
    expect(await emptyRes.json()).toEqual([]);

    const createB02 = await app.handle(
      jsonRequest("/products", "POST", {
        id: "B02",
        sku: "SKU-B02",
        name: "Product B02",
        priceSatang: 2000,
      })
    );
    expect(createB02.status).toBe(201);

    const createA01 = await app.handle(
      jsonRequest("/products", "POST", {
        id: "A01",
        sku: "SKU-A01",
        name: "Product A01",
        priceSatang: 1000,
      })
    );
    expect(createA01.status).toBe(201);

    const listRes = await app.handle(jsonRequest("/products", "GET"));
    expect(listRes.status).toBe(200);

    const listBody = (await listRes.json()) as Array<{
      id: string;
      sku: string;
      name: string;
      priceSatang: number;
      createdAt: string;
    }>;

    expect(listBody.map((item) => item.id)).toEqual(["A01", "B02"]);
  });

  test("เพิ่มข้อมูลถูกต้อง → ได้ 201 และอ่านข้อมูลที่เพิ่มกลับได้", async () => {
    const payload = {
      id: "P01",
      sku: "SKU-P01",
      name: "Mechanical Switch",
      priceSatang: 15000,
    };

    const createRes = await app.handle(jsonRequest("/products", "POST", payload));
    expect(createRes.status).toBe(201);

    const created = (await createRes.json()) as {
      id: string;
      sku: string;
      name: string;
      priceSatang: number;
      createdAt: string;
    };

    expect(created.id).toBe(payload.id);
    expect(created.sku).toBe(payload.sku);
    expect(created.name).toBe(payload.name);
    expect(created.priceSatang).toBe(payload.priceSatang);
    expect(typeof created.createdAt).toBe("string");

    const listRes = await app.handle(jsonRequest("/products", "GET"));
    expect(listRes.status).toBe(200);
    const all = (await listRes.json()) as Array<{ id: string; sku: string }>;
    expect(all.some((item) => item.id === "P01" && item.sku === "SKU-P01")).toBe(true);
  });

  test("อ่าน id ที่ไม่มี → ได้ 404", async () => {
    const res = await app.handle(jsonRequest("/products/NOT_EXIST_ID", "GET"));
    expect(res.status).toBe(404);
  });

  test("เพิ่ม code (sku) ซ้ำ → ได้ 409 และไม่เพิ่มแถวใหม่", async () => {
    const firstRes = await app.handle(
      jsonRequest("/products", "POST", {
        id: "P01",
        sku: "DUP-SKU",
        name: "First Product",
        priceSatang: 5000,
      })
    );
    expect(firstRes.status).toBe(201);

    const dupRes = await app.handle(
      jsonRequest("/products", "POST", {
        id: "P02",
        sku: "DUP-SKU",
        name: "Duplicate SKU Product",
        priceSatang: 6000,
      })
    );
    expect(dupRes.status).toBe(409);

    const listRes = await app.handle(jsonRequest("/products", "GET"));
    const rows = (await listRes.json()) as Array<{ id: string }>;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.id).toBe("P01");
  });

  test("เพิ่ม code (sku) ว่างหรือมีแต่ช่องว่าง → ได้ 422 และไม่เพิ่มแถว", async () => {
    for (const badSku of ["", "   "]) {
      const res = await app.handle(
        jsonRequest("/products", "POST", {
          id: `BAD-${badSku.length}`,
          sku: badSku,
          name: "Invalid SKU Product",
          priceSatang: 3000,
        })
      );
      expect(res.status).toBe(422);
    }

    const listRes = await app.handle(jsonRequest("/products", "GET"));
    const rows = (await listRes.json()) as Array<unknown>;
    expect(rows).toHaveLength(0);
  });

  test("แก้ไขข้อมูลและลบข้อมูลที่มีอยู่ → ผลและข้อมูลตรง contract", async () => {
    const createRes = await app.handle(
      jsonRequest("/products", "POST", {
        id: "P10",
        sku: "SKU-10",
        name: "Old Name",
        priceSatang: 1000,
      })
    );
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { createdAt: string };

    const updateRes = await app.handle(
      jsonRequest("/products/P10", "PUT", {
        sku: "SKU-10-NEW",
        name: "New Name",
        priceSatang: 2500,
      })
    );
    expect(updateRes.status).toBe(200);
    const updated = (await updateRes.json()) as {
      id: string;
      sku: string;
      name: string;
      priceSatang: number;
      createdAt: string;
    };

    expect(updated).toEqual({
      id: "P10",
      sku: "SKU-10-NEW",
      name: "New Name",
      priceSatang: 2500,
      createdAt: created.createdAt,
    });

    const deleteRes = await app.handle(jsonRequest("/products/P10", "DELETE"));
    expect(deleteRes.status).toBe(200);
    const deleted = (await deleteRes.json()) as {
      id: string;
      sku: string;
      name: string;
      priceSatang: number;
      createdAt: string;
    };
    expect(deleted).toEqual(updated);

    const afterDeleteRes = await app.handle(jsonRequest("/products", "GET"));
    expect(afterDeleteRes.status).toBe(200);
    expect(await afterDeleteRes.json()).toEqual([]);
  });
});


test("rollback เมื่อเพิ่ม code ซ้ำ", () => {
  const code = "A01";
  const before = db.select().from(products)
    .where(eq(products.id, code)).all();
  expect(before).toEqual([]);

  let firstInserted = false;
  expect(() => db.transaction((tx) => {
    tx.insert(products).values({ id: code, sku: `SKU-${code}`, name: "Item A", priceSatang: 1000, createdAt: new Date() }).run();
    firstInserted = true;
    tx.insert(products).values({ id: code, sku: `SKU-${code}`, name: "Item B", priceSatang: 2000, createdAt: new Date() }).run();
  })).toThrow();

  expect(firstInserted).toBe(true);
  const after = db.select().from(products)
    .where(eq(products.id, code)).all();
  expect(after).toEqual([]);
});
