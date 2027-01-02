# Week 9: Service boundary map
## Catalog Service
- หน้าที่และตาราง/fields: products (id, sku, name, priceCents, createdAt)
- Entry point: microservices/services/catalog/src/index.ts
- Config: microservices/services/catalog/src/config.ts
- Schema: microservices/services/catalog/src/db/schema.ts
- Migration folder: microservices/services/catalog/drizzle/
- SQLite path: microservices/services/catalog/data/catalog.sqlite
- Port และ health URL: 3101, http://localhost:3101/health
## Order Service
- หน้าที่และตาราง/fields: orders (id, ownerId, status), order_items (orderId, productId, productNameSnapshot, unitPriceCents, quantity)
- Entry point: microservices/services/orders/src/index.ts
- Config: microservices/services/orders/src/config.ts
- Schema: microservices/services/orders/src/db/schema.ts
- Migration folder: microservices/services/orders/drizzle/
- SQLite path: microservices/services/orders/data/orders.sqlite
- Port และ health URL: 3102, http://localhost:3102/health
## Dependency ที่อนุญาตและที่ห้าม
- อนุญาต/แผน Week 10: Web เรียก API ตาม contract; การเรียก HTTP ระหว่าง Service เป็นแผนในอนาคต ยังไม่สร้างในสัปดาห์นี้
- ห้าม: import schema/client หรือเปิดฐานข้อมูลของอีก Service โดยตรง
## Trade-off
- ประโยชน์: แยกการเปลี่ยนแปลงตามเจ้าของข้อมูลได้; ต้นทุน: ต้องดูแล process และการเชื่อมต่อเพิ่ม

## Acceptance cases (สำหรับตรวจใน Action ถัดไป)
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| ... | ... | | |

