# Product API v1 — mini-ecommerce
สถานะ: PROPOSED
ขอบเขต: จัดการรายการสินค้า โดยใช้ Product ตาม CRUD plan

## Product
```

ProductAPIv1.md
4 KB
Broccoli 🥦 [CS],  — 15:31
/**
 * Product API v1 integration tests (Week 6 CRUD contract).
 *
 * IMPORTANT:
 * - Use a dedicated test database, never development/production data.
 * - Run migrations against that test database before running this suite.

Product.test.ts
11 KB
﻿
# Product API v1 — mini-ecommerce
สถานะ: PROPOSED
ขอบเขต: จัดการรายการสินค้า โดยใช้ Product ตาม CRUD plan

## Product
```
{
  "id": "r001",
  "code": "notebook",
  "name": "สมุด",
  "satang": 12900
  "available": true,
}
```

id เป็น string ที่ server สร้าง; 
code ต้องไม่ซ้ำ และ code กับ name ต้องไม่ว่างหลัง trim

## Error response
```
{
  "error": {
    "code": "CODE_ALREADY_EXISTS",
    "message": "Code already exists"
  }
}
```
ตัวอย่าง error code: NOT_FOUND, CODE_ALREADY_EXISTS, VALIDATION_ERROR

## GET /api/v1/Product
Request: ไม่ต้องส่ง body
Response 200:
```
{
  "data": [
    {
      "id": "r001",
      "code": "notebook",
      "name": "สมุด",
      "satang": 12900
      "available": true,
    }
  ]
}
```
Acceptance criteria:
- เมื่อมีข้อมูล ให้คืนรายการเรียง code จากน้อยไปมาก
- เมื่อไม่มีข้อมูล ให้ตอบ 200 พร้อม {"data": []}

## GET /api/v1/Product/:id
Request ตัวอย่าง: GET /api/v1/Product/r001
Response 200: {"data": {
  "id": "r001",
  "code": "notebook",
  "name": "สมุด",
  "satang": 12900
  "available": true,
}}
Acceptance criteria:
- เมื่อพบ id ให้ตอบ 200 พร้อม resource ที่ตรงกัน
- เมื่อไม่พบ id ให้ตอบ 404 พร้อม error.code เป็น NOT_FOUND

## POST /api/v1/Product
Request body:
```
{
  "code": "notebook",
  "name": "สมุด",
  "satang": 12900
}
```
Response 201: {"data": {
  "id": "r001",
  "code": "notebook",
  "name": "สมุด",
  "satang": 12900
  "available": true,
}}
Acceptance criteria:
- เมื่อข้อมูลถูกต้อง ให้สร้าง 1 รายการ ตอบ 201 และ server กำหนด id และ isActavailableive เป็น true
- เมื่อ code หรือ name ว่างหลัง trim ให้ตอบ 422 และไม่เพิ่มรายการ
- เมื่อ code ซ้ำ ให้ตอบ 409 พร้อม error.code เป็น CODE_ALREADY_EXISTS และไม่เพิ่มรายการ

## PUT /api/v1/Product/:id
Request ตัวอย่าง: PUT /api/v1/Product/r001
Request body:
{
  "code": "notebook",
  "name": "สมุด",
  "satang": 12900
  "available": true,
}
Response 200: {"data": {
  "id": "r001",
  "code": "notebook",
  "name": "สมุด",
  "satang": 12900
  "available": true,
}}
Acceptance criteria:
- เมื่อพบ id และข้อมูลถูกต้อง ให้แทนค่า code, name และ isActive แล้วตอบ 200 พร้อมข้อมูลหลังแก้ไข
- เมื่อไม่พบ id ให้ตอบ 404; เมื่อ code ซ้ำกับรายการอื่นให้ตอบ 409; เมื่อข้อมูลไม่ถูกต้องให้ตอบ 422

## DELETE /api/v1/Product/:id
Request ตัวอย่าง: DELETE /api/v1/Product/r001
Response 200: {"data": {"id": "r001", "deleted": true}}
Acceptance criteria:
- เมื่อพบ id ให้ลบรายการและตอบ 200 พร้อม id และ deleted: true
- เมื่อไม่พบ id ให้ตอบ 404 พร้อม error.code เป็น NOT_FOUND