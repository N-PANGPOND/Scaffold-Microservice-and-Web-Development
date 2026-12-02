## วิธีเรียก 
 - API: GET /api/v1/catalog/products; query available ส่งหรือไม่ส่งก็ได้ แต่ถ้าเลือกส่ง true หรือ false เท่านั้น

## Request Flow
 Client ส่ง Request -> TypeBox (schema) ตรวจ Type คิวรี่  -> handlerตรวจค่า -> ดึงข้อมูล/กรองสินค้า -> ส่ง Response กลับ

## รูปแบบ Response
กรณีสำเร็จ
```json
{
  "data": [
    {
      "id": "001",
      "name": "ปากกา",
      "price": 2500,
      "available": true
    }
  ]
}
```

กรณีส่งค่า Query ไม่ถูกต้อง
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Query parameter 'available' must be 'true' or 'false'"
  }
}
```

## ตารางผลที่คาด
| ค่าที่ส่งใน query | HTTP status ที่คาด | ผลตอบกลับที่คาด | เหตุผล |
| :--- | :---: | :--- | :--- |
| `available=yes` | 422 | `error code VALIDATION_ERROR` | `yes` ไม่ใช่ค่าที่ API อนุญาต |
| `ไม่ส่ง available` | 200 | `สินค้าทั้งหมด` | ไม่ส่ง available ได้เพราะ available เป็น optional |
| `available=true` | 200 | `สินค้าที่ว่าง` | `true` เป็นค่าที่ API อนุญาต |
| `available=false` | 200 | `สินค้าที่ไม่ว่าง` | `false` เป็นค่าที่ API อนุญาต |
| `available=` | 422 | `error code VALIDATION_ERROR` | ค่าว่าง ("") ไม่ใช่ค่าที่ API อนุญาต |
