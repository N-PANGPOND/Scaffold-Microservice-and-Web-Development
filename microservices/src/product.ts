import { asc, eq } from "drizzle-orm";
import { db } from "./db/client";
import { products } from "./db/schema";

export type NewProductInput = {
  id: string;
  sku: string;
  name: string;
  priceSatang: number;
  createdAt?: Date;
};

export function listProducts() {
  return db.select().from(products).orderBy(asc(products.id)).all();
}

export function createProducts(input: NewProductInput) {
  return db
    .insert(products).values({
      id: input.id,
      sku: input.sku,
      name: input.name,
      priceSatang: input.priceSatang,
      createdAt: input.createdAt ?? new Date(),
    }).returning().get();
}

export type UpdateProductInput = Partial<
  Omit<NewProductInput, "id" | "createdAt">
>;

export function editProducts(id: string, input: Partial<UpdateProductInput>) {
    const patch: UpdateProductInput = {};

  if (input.sku !== undefined) patch.sku = input.sku.trim();
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.priceSatang !== undefined) patch.priceSatang = input.priceSatang;

  // ป้องกัน Drizzle error "No values to set" กรณีไม่มีฟิลด์ส่งมาแก้ไขเลย
  if (Object.keys(patch).length === 0) {
    return db.select().from(products).where(eq(products.id, id)).get();
  }
  return db
    .update(products)
    .set(patch)
    .where(eq(products.id, id))
    .returning()
    .get();
}
export function deleteProducts(id: string) {
  return db
    .delete(products)
    .where(eq(products.id, id))
    .returning()
    .get();
}
