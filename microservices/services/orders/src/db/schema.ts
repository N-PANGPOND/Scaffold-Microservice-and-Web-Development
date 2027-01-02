import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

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
    productId: text("product_id").notNull(), 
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