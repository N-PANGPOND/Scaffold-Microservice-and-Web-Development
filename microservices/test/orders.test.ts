import { Database } from "bun:sqlite";
import { beforeEach, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import * as schema from "../src/db/schema";
import { cancelOrder, createOrder, type OrderDb } from "../src/orders";

function setupTestDb(): { sqlite: Database; db: OrderDb } {
  const sqlite = new Database(":memory:");
  sqlite.run("PRAGMA foreign_keys = ON;");

  sqlite.run(`
    CREATE TABLE products (
      id TEXT PRIMARY KEY NOT NULL,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      price_satang INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE orders (
      id TEXT PRIMARY KEY NOT NULL,
      owner_id TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      CONSTRAINT orders_status_check CHECK (status IN ('pending', 'confirmed', 'cancelled'))
    );

    CREATE TABLE order_items (
      order_id TEXT PRIMARY KEY NOT NULL,
      product_id TEXT NOT NULL,
      product_name_snapshot TEXT NOT NULL,
      unit_price_satang INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE cascade,
      FOREIGN KEY (product_id) REFERENCES products(id),
      CONSTRAINT order_items_quantity_check CHECK (quantity >= 1 AND quantity <= 5)
    );
  `);

  const db = drizzle(sqlite, { schema });
  return { sqlite, db };
}

describe("orders service", () => {
  let sqlite: Database;
  let db: OrderDb;

  beforeEach(() => {
    const setup = setupTestDb();
    sqlite = setup.sqlite;
    db = setup.db;

    db.insert(schema.products)
      .values({
        id: "pen-01",
        sku: "SKU-PEN-01",
        name: "ปากกาหมึกเจล",
        priceSatang: 12900,
        createdAt: new Date("2026-01-01T00:00:00Z"),
      })
      .run();
  });

  it("สร้างคำสั่งซื้อสำเร็จ และบันทึกราคา ณ เวลาสั่งซื้อ", () => {
    const result = createOrder(db, "buyer-a", {
      productId: "pen-01",
      quantity: 2,
    });

    expect(result.status).toBe("created");
    if (result.status !== "created") return;

    expect(result.order.ownerId).toBe("buyer-a");
    expect(result.order.status).toBe("pending");
    expect(result.order.item.productId).toBe("pen-01");
    expect(result.order.item.productNameSnapshot).toBe("ปากกาหมึกเจล");
    expect(result.order.item.unitPriceSatang).toBe(12900);
    expect(result.order.item.quantity).toBe(2);
  });

  it("อนุญาตจำนวนขอบล่าง (1) และขอบบน (5)", () => {
    const res1 = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 1 });
    const res5 = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 5 });

    expect(res1.status).toBe("created");
    expect(res5.status).toBe("created");
  });

  it("ปฏิเสธจำนวนที่ไม่ถูกต้อง (0, 6, -1, 1.5) และไม่บันทึกข้อมูล", () => {
    const invalidQuantities = [0, 6, -1, 1.5];

    for (const qty of invalidQuantities) {
      const result = createOrder(db, "buyer-a", {
        productId: "pen-01",
        quantity: qty,
      });
      expect(result.status).toBe("invalid_input");
    }

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  it("ไม่พบสินค้า → คืน product_not_found และไม่เหลือ order ค้าง", () => {
    const result = createOrder(db, "buyer-a", {
      productId: "unknown-99",
      quantity: 1,
    });

    expect(result.status).toBe("product_not_found");
    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  it("เก็บ price snapshot เดิม แม้ราคาสินค้าใน catalog เปลี่ยนภายหลัง", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "pen-01",
      quantity: 2,
    });
    expect(created.status).toBe("created");
    if (created.status !== "created") return;

    // แก้ชื่อและราคาสินค้าในฐานข้อมูลภายหลัง
    db.update(schema.products)
      .set({ name: "ปากกาหมึกเจล รุ่นใหม่", priceSatang: 14900 })
      .where(eq(schema.products.id, "pen-01"))
      .run();

    const savedItem = db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, created.order.id))
      .get();

    expect(savedItem?.productNameSnapshot).toBe("ปากกาหมึกเจล");
    expect(savedItem?.unitPriceSatang).toBe(12900);
  });

  it("เจ้าของสามารถยกเลิกคำสั่งซื้อสถานะ pending ได้", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "pen-01",
      quantity: 1,
    });
    if (created.status !== "created") throw new Error("setup failed");

    const cancelled = cancelOrder(db, "buyer-a", created.order.id);
    expect(cancelled.status).toBe("cancelled");

    const savedOrder = db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, created.order.id))
      .get();
    expect(savedOrder?.status).toBe("cancelled");
  });

  it("ผู้ใช้อื่นยกเลิกคำสั่งซื้อของเจ้าของไม่ได้ และสถานะต้องไม่เปลี่ยน", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "pen-01",
      quantity: 1,
    });
    if (created.status !== "created") throw new Error("setup failed");

    const result = cancelOrder(db, "buyer-b", created.order.id);
    expect(result.status).toBe("order_not_found");

    const savedOrder = db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, created.order.id))
      .get();
    expect(savedOrder?.status).toBe("pending");
  });

  it("ไม่อนุญาตให้ยกเลิกคำสั่งซื้อสถานะ confirmed หรือ cancelled", () => {
    const created = createOrder(db, "buyer-a", {
      productId: "pen-01",
      quantity: 1,
    });
    if (created.status !== "created") throw new Error("setup failed");

    // จำลองสถานะ confirmed
    db.update(schema.orders)
      .set({ status: "confirmed" })
      .where(eq(schema.orders.id, created.order.id))
      .run();

    const cancelConfirmed = cancelOrder(db, "buyer-a", created.order.id);
    expect(cancelConfirmed.status).toBe("invalid_transition");

    // จำลองสถานะ cancelled
    db.update(schema.orders)
      .set({ status: "cancelled" })
      .where(eq(schema.orders.id, created.order.id))
      .run();

    const cancelCancelled = cancelOrder(db, "buyer-a", created.order.id);
    expect(cancelCancelled.status).toBe("invalid_transition");
  });

  it("rollback ทั้งหมดหากบันทึกรายการสินค้า (order_items) ไม่สำเร็จ", () => {
    // จำลอง error ด้วย SQLite trigger เมื่อพยายาม insert ลง order_items
    sqlite.exec(`
      CREATE TRIGGER fail_order_item_insert
      BEFORE INSERT ON order_items
      BEGIN
        SELECT RAISE(ABORT, 'simulated order_items failure');
      END;
    `);

    expect(() =>
      createOrder(db, "buyer-a", {
        productId: "pen-01",
        quantity: 2,
      })
    ).toThrow("simulated order_items failure");

    // ต้องไม่มี order หรือ order_item ค้างอยู่ในฐานข้อมูล
    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });
});