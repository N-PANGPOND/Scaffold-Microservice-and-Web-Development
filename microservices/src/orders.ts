import { and, eq } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import * as schema from "./db/schema";

export type OrderDb = BunSQLiteDatabase<typeof schema>;

export type CreateOrderInput = {
  productId: string;
  quantity: number;
};

export type CreateOrderResult =
  | {
      status: "created";
      order: {
        id: string;
        ownerId: string;
        status: "pending";
        createdAt: Date;
        item: {
          orderId: string;
          productId: string;
          productNameSnapshot: string;
          unitPriceSatang: number;
          quantity: number;
        };
      };
    }
  | { status: "invalid_input" }
  | { status: "product_not_found" };

export type CancelOrderResult =
  | {
      status: "cancelled";
      order: {
        id: string;
        ownerId: string;
        status: "cancelled";
        createdAt: Date;
      };
    }
  | { status: "order_not_found" }
  | { status: "invalid_transition" };

export function createOrder(
  db: OrderDb,
  actorId: string,
  input: CreateOrderInput
): CreateOrderResult {
  if (
    !actorId ||
    typeof input?.productId !== "string" ||
    input.productId.trim() === "" ||
    typeof input.quantity !== "number" ||
    !Number.isInteger(input.quantity) ||
    input.quantity < 1 ||
    input.quantity > 5
  ) {
    return { status: "invalid_input" };
  }

  return db.transaction((tx) => {
    const product = tx
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, input.productId))
      .get();

    if (!product) {
      return { status: "product_not_found" };
    }

    const orderId = crypto.randomUUID();
    const createdAt = new Date();

    const createdOrder = tx
      .insert(schema.orders)
      .values({
        id: orderId,
        ownerId: actorId,
        status: "pending",
        createdAt,
      })
      .returning()
      .get();

    const createdItem = tx
      .insert(schema.orderItems)
      .values({
        orderId,
        productId: product.id,
        productNameSnapshot: product.name,
        unitPriceSatang: product.priceSatang,
        quantity: input.quantity,
      })
      .returning()
      .get();

    return {
      status: "created",
      order: {
        id: createdOrder.id,
        ownerId: createdOrder.ownerId,
        status: "pending",
        createdAt: createdOrder.createdAt,
        item: createdItem,
      },
    };
  });
}

export function cancelOrder(
  db: OrderDb,
  actorId: string,
  orderId: string
): CancelOrderResult {
  if (!actorId || typeof orderId !== "string" || orderId.trim() === "") {
    return { status: "order_not_found" };
  }

  return db.transaction((tx) => {
    const existing = tx
      .select()
      .from(schema.orders)
      .where(
        and(eq(schema.orders.id, orderId), eq(schema.orders.ownerId, actorId))
      )
      .get();

    if (!existing) {
      return { status: "order_not_found" };
    }

    if (existing.status !== "pending") {
      return { status: "invalid_transition" };
    }

    const updated = tx
      .update(schema.orders)
      .set({ status: "cancelled" })
      .where(
        and(eq(schema.orders.id, orderId), eq(schema.orders.ownerId, actorId))
      )
      .returning()
      .get();

    return {
      status: "cancelled",
      order: {
        id: updated.id,
        ownerId: updated.ownerId,
        status: "cancelled",
        createdAt: updated.createdAt,
      },
    };
  });
}