# Week 8 — Checkpoint record
- ผู้เรียน: [ชื่อ-นามสกุล / aka]
- Branch: [ชื่อ branch เช่น week8-microservice]
- สภาพแวดล้อม: Bun v1.4.4 (38afee6c8) บน Linux (WSL)
- คำสั่ง: `bun test test/orders.test.ts` และ `bun run check` (`eslint . && tsc --noEmit && bun test`)
- ผลจริง: `bun test test/orders.test.ts` ผ่าน 9 tests (30 expect() calls) และ `bun run check` ผ่านทั้งหมด (lint/typecheck ไม่มี error, test รวม 38 pass, 0 fail, 98 expect() calls จาก 7 ไฟล์)
- จำนวน tests: 38 (เฉพาะ orders.test.ts: 9) | ผ่าน: 38 (orders: 9) | ไม่ผ่าน: 0

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| สร้างคำสั่งซื้อสำเร็จ | `actor=buyer-a`, `productId=pen-01`, `quantity=2` | สร้าง order สถานะ `pending` และเก็บ `unitPriceSatang=12900` | สร้าง order สำเร็จและบันทึกราคา ณ เวลาสั่งซื้อ (`created`) | ผ่าน |
| จำนวนขอบล่างและขอบบน | `quantity=1` และ `quantity=5` | อนุญาตให้สร้างคำสั่งซื้อได้ทั้งคู่ | อนุญาตจำนวนขอบล่าง (1) และขอบบน (5) | ผ่าน |
| จำนวนไม่ถูกต้อง | `quantity=0, 6, -1, 1.5` | คืน `invalid_input` และไม่บันทึกข้อมูล | ปฏิเสธจำนวนที่ไม่ถูกต้อง และไม่บันทึกข้อมูล | ผ่าน |
| ไม่พบสินค้า | `productId=unknown-99`, `quantity=1` | คืน `product_not_found` และไม่เหลือ order ค้าง | คืน `product_not_found` และไม่เหลือ order ค้าง | ผ่าน |
| ราคาสินค้าเปลี่ยนภายหลัง | แก้ราคา `pen-01` เป็น `14900` หลังสร้าง order | order เดิมยังเก็บราคา `12900` และชื่อเดิม | เก็บ price snapshot เดิม แม้ราคาสินค้าใน catalog เปลี่ยนภายหลัง | ผ่าน |
| เจ้าของยกเลิกคำสั่งซื้อ | `actor=buyer-a` ยกเลิก order ตนเองที่ `pending` | เปลี่ยนสถานะเป็น `cancelled` | เจ้าของสามารถยกเลิกคำสั่งซื้อสถานะ `pending` ได้ | ผ่าน |
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | B ขอให้ยกเลิก order ของ A ที่ `pending` | ปฏิเสธและสถานะไม่เปลี่ยน | ปฏิเสธ (`order_not_found`) และสถานะยังเป็น `pending` ไม่เปลี่ยน | ผ่าน |
| ยกเลิกสถานะที่ไม่อนุญาต | `actor=buyer-a` ยกเลิก `confirmed` หรือ `cancelled` | ปฏิเสธ (`invalid_transition`) และสถานะไม่เปลี่ยน | ไม่อนุญาตให้ยกเลิกคำสั่งซื้อสถานะ `confirmed` หรือ `cancelled` | ผ่าน |
| Rollback เมื่อ insert ลูกไม่สำเร็จ | จำลอง SQLite trigger abort ตอน insert `order_items` | ย้อนกลับ transaction ทั้งหมด ไม่เหลือ order ค้าง | rollback ทั้งหมดหากบันทึกรายการสินค้า (`order_items`) ไม่สำเร็จ | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง