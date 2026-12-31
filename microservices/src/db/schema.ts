import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  priceSatang: integer("price_satang").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const orders = sqliteTable(
  "orders",
  {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").notNull(),
    status: text("status").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  },
  (table) => [
    check(
      "orders_status_check",
      sql`${table.status} IN ('pending', 'confirmed', 'cancelled')`
    ),
  ]
);

export const orderItems = sqliteTable(
  "order_items",
  {
    orderId: text("order_id")
      .primaryKey()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    productNameSnapshot: text("product_name_snapshot").notNull(),
    unitPriceSatang: integer("unit_price_satang").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [
    check(
      "order_items_quantity_check",
      sql`${table.quantity} >= 1 AND ${table.quantity} <= 5`
    ),
  ]
);

export const resources = sqliteTable("resources", {
  id: text("id").notNull().primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});