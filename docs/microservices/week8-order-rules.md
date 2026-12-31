# Week 8 Order Rules

## Goal
ระบุพฤติกรรมการสร้างคำสั่งซื้อที่ต้องการ เพื่อรับประกันความถูกต้องของข้อมูล ราคา สิทธิ์การเข้าถึง และการเปลี่ยนสถานะก่อนเริ่มเขียนโค้ด

## Trusted inputs
- `productId` และ `quantity` มาจากคำขอ
- ชื่อสินค้า (`name`) และราคา (`priceCents`) ต้องอ่านจากตาราง `products` ในฐานข้อมูลเท่านั้น
- ผู้เป็นเจ้าของ (`ownerId`) มาจากข้อมูลยืนยันตัวตนที่เชื่อถือได้ (`actorId` จาก auth context หรือ test fixture) ไม่รับจาก browser

## Rules
- `quantity` ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 5 (รวม 1 และ 5)
- สินค้า (`productId`) ต้องมีอยู่ในตาราง `products`
- คำสั่งซื้อ (`orders`) และรายการสินค้า (`order_items`) ต้องบันทึกสำเร็จหรือย้อนกลับ (rollback) พร้อมกัน
- คำสั่งซื้อที่สร้างใหม่จะเริ่มต้นที่สถานะ `pending` เสมอ

## Transaction boundary
- การบันทึกข้อมูลในตาราง `orders` และการบันทึกในตาราง `order_items` ต้องอยู่ใน transaction เดียวกัน
- หากไม่พบสินค้า หรือการบันทึกรายการสินค้าใน `order_items` ไม่สำเร็จ ระบบต้อง rollback การเปลี่ยนแปลงทั้งหมด เพื่อไม่ให้เหลือคำสั่งซื้อเปล่า ๆ ค้างอยู่ในฐานข้อมูล

## Price snapshot
- เมื่อสร้างคำสั่งซื้อ ระบบจะคัดลอกชื่อสินค้าและราคาต่อหน่วย ณ เวลาสั่งซื้อจากฐานข้อมูลมาเก็บไว้ใน `order_items` (`productNameSnapshot` และ `unitPriceCents`)
- หากร้านค้ามีการแก้ไขชื่อหรือราคาสินค้าในตาราง `products` ภายหลัง ประวัติคำสั่งซื้อเดิมต้องยังคงแสดงชื่อและราคาเดิม ณ เวลาที่สั่งซื้อ

## Ownership and allowed state transitions
- **สิทธิ์เจ้าของ (Ownership):** เฉพาะผู้เป็นเจ้าของ (`actorId === order.ownerId`) เท่านั้นที่สามารถอ่านหรือยกเลิกคำสั่งซื้อของตนเองได้ ผู้ใช้อื่นไม่สามารถอ่านหรือเปลี่ยนแปลงสถานะได้
- **การเปลี่ยนสถานะ (State transitions):** อนุญาตให้เปลี่ยนจาก `pending` เป็น `cancelled` ได้เท่านั้น (`pending → cancelled`) หากคำสั่งซื้ออยู่ในสถานะ `confirmed` หรือ `cancelled` แล้ว จะไม่อนุญาตให้ยกเลิก

## Acceptance cases
| Case | Input | Expected result | Must not happen |
| :--- | :--- | :--- | :--- |
| 1. สร้างคำสั่งซื้อสำเร็จ | `actor=buyer-a`, `productId=pen-01` (ราคา 12,900 สตางค์), `quantity=2` | สร้าง order สถานะ `pending` และ order_item ที่ `unitPriceCents=12900` (ยอดรวม 25,800) คืนค่า `created` | ราคาหรือ `ownerId` จาก browser ไม่ถูกนำมาใช้ |
| 2. จำนวนขอบล่าง (1 ชิ้น) | `actor=buyer-a`, `productId=pen-01`, `quantity=1` | ผ่านการตรวจจำนวน สร้าง order และ order_item สำเร็จ คืนค่า `created` | ระบบปฏิเสธจำนวนที่ถูกต้อง |
| 3. จำนวนขอบบน (5 ชิ้น) | `actor=buyer-a`, `productId=pen-01`, `quantity=5` | ผ่านการตรวจจำนวน สร้าง order และ order_item สำเร็จ คืนค่า `created` | ระบบปฏิเสธจำนวนที่ถูกต้อง |
| 4. จำนวนไม่ถูกต้อง (0, 6, -1, 1.5) | `actor=buyer-a`, `productId=pen-01`, `quantity=0` (และทดสอบ 6, -1, 1.5) | ปฏิเสธคำขอ คืนค่า `invalid_input` | ไม่มีการบันทึก order หรือ order_item ใหม่ในฐานข้อมูล |
| 5. ไม่พบสินค้า | `actor=buyer-a`, `productId=unknown-99`, `quantity=1` | ปฏิเสธคำขอ คืนค่า `product_not_found` | ไม่เหลือ order ค้างอยู่ในฐานข้อมูล |
| 6. ราคาสินค้าเปลี่ยนภายหลัง (Snapshot) | สร้าง order ที่ `pen-01` ราคา 12,900 แล้วแก้ราคาสินค้าเป็น 14,900 | เมื่อกลับมาอ่าน order เดิม ยังคงได้ `unitPriceCents=12900` | ราคาในคำสั่งซื้อเดิมไม่เปลี่ยนเป็น 14,900 |
| 7. เจ้าของยกเลิกสถานะ `pending` | `actor=buyer-a`, ยกเลิก order ของตนเองที่สถานะ `pending` | สถานะเปลี่ยนเป็น `cancelled` คืนค่า `cancelled` | order ของผู้ใช้อื่นไม่ถูกกระทบ |
| 8. ผู้ใช้อื่นพยายามยกเลิก | `actor=buyer-b`, ยกเลิก order ของ `buyer-a` ที่สถานะ `pending` | ปฏิเสธคำขอ คืนค่า `order_not_found` | สถานะคำสั่งซื้อของ `buyer-a` ยังเป็น `pending` ไม่เปลี่ยนแปลง |
| 9. ยกเลิกสถานะ `confirmed` หรือ `cancelled` | `actor=buyer-a`, ยกเลิก order ของตนเองที่สถานะ `confirmed` หรือ `cancelled` | ปฏิเสธคำขอ คืนค่า `invalid_transition` | สถานะคำสั่งซื้อไม่เปลี่ยน |
| 10. Rollback เมื่อบันทึกรายการไม่สำเร็จ | จำลองข้อผิดพลาดขณะบันทึก `order_items` | ย้อนกลับ transaction ทั้งหมด | ไม่มี row ใหม่ค้างอยู่ในตาราง `orders` |
