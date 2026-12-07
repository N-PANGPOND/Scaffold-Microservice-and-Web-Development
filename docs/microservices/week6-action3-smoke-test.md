# บันทึกผล Smoke Test (Action 3)

- **วันที่และเวลา:** 7 ธันวาคม 2026 (ช่วงประมาณ 23:04–23:11 น. / 16:07–16:11 GMT)
- **โครงงาน:** mini-ecommerce
- **ฐานข้อมูลทดสอบ / path:** ./data/week6-check.sqlite (microservices/data/week6-check.sqlite)
- **สภาพข้อมูลก่อนตรวจ:** 0 รายการ
- **ตำแหน่งและ port ของ server:** http://localhost:3000

| สิ่งที่ตรวจและคำสั่ง | ผลที่คาด | ผลจริง: status และ response | สถานะ / สิ่งที่ต้องแก้ |
| --- | --- | --- | --- |
| บริการทำงาน: `curl -i http://localhost:3000/health` | `200 OK` และ body `{"status":"ok"}` | status: `200 OK` / body: `{"status":"ok"}` | ____________________ |
| catalog เดิม: `curl -i http://localhost:3000/api/v1/catalog/products` | `200 OK` และรายการสินค้า catalog (`notebook`, `pen`) | status: `200 OK` / body: `{"data":[{"id":"notebook","name":"สมุดบันทึก","priceSatang":12900,"available":true},{"id":"pen","name":"ปากกาสีน้ำเงิน","priceSatang":2500,"available":false}]}` | ____________________ |
| รายการสินค้า: `curl -i http://localhost:3000/products` | `200 OK` และ array ว่าง (`[]`) ก่อนเพิ่มข้อมูล | status: `200 OK` / body: `[]` | ____________________ |
| เพิ่มสินค้า: `curl -i -X POST http://localhost:3000/products ...` (`P01`) | `201 Created` และคืนข้อมูลสินค้า `P01` | status: `201 Created` / body: `{"id":"P01","sku":"SKU-P01","name":"Test Product","priceSatang":5000,"createdAt":"2026-12-07T16:10:58.000..."}` | ____________________ |
| แก้ไขสินค้า: `curl -i -X PUT http://localhost:3000/products/P01 ...` | `200 OK` และคืนข้อมูลที่อัปเดต (`"Updated Product"`, `7500`) | status: `200 OK` / body: `{"id":"P01","sku":"SKU-P01","name":"Updated Product","priceSatang":7500,"createdAt":"2026-12-07T16:10:58...."}` | ____________________ |
| ลบสินค้า: `curl -i -X DELETE http://localhost:3000/products/P01` | `200 OK` และคืนข้อมูลรายการที่ถูกลบ | status: `200 OK` / body: `{"id":"P01","sku":"SKU-P01","name":"Updated Product","priceSatang":7500,"createdAt":"2026-12-07T16:10:58...."}` | ____________________ |

- **ปัญหาที่พบและวิธีแก้:** (2) ยังไม่สร้างตารางใน DB เลยติด `SQLiteError: no such table: products` แล้วแก้ด้วย `db:generate` และ `db:migrate`, (3) เคส sku ว่างที่คืน `400` แต่เทสต์คาดหวัง `422`
- **ผู้บันทึก:** ปอน สุธีกานต์