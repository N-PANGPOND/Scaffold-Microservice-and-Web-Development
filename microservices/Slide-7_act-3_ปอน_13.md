# Act 3 — บันทึกผลการทดสอบระบบ Authentication และ Authorization

- **ผู้บันทึก:** ปอน สุธีกานต์ (เลขที่ `13`)
- **วันที่บันทึก:** 9 ธันวาคม 2026
- **Branch:** `week7-microservice`

## 1. สรุปผลการทดสอบ (Behavioral Test & Live HTTP Test)

| กรณีทดสอบ | Endpoint | Cookie / Session | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :---: | :---: | :---: |
| ไม่มี cookie | `GET /api/v1/week7/demo/products` | ไม่มี | `401 UNAUTHENTICATED` | `401 UNAUTHENTICATED` (ทั้ง `bun test` และ `curl`) | ผ่าน |
| session ไม่รู้จัก | `GET /api/v1/week7/demo/products` | `demo_session=unknown` | `401 UNAUTHENTICATED` | `401 UNAUTHENTICATED` (`bun test`) | ผ่าน |
| `buyer` ดูรายการสินค้า | `GET /api/v1/week7/demo/products` | `demo_session=week7-test-buyer` | `200` + รายการสินค้า | `200` + `NB-01` (`notebook`), `PN-02` (`pen`) (ทั้ง `bun test` และ `curl`) | ผ่าน |
| `buyer` ดู admin audit | `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-buyer` | `403 FORBIDDEN` | `403 FORBIDDEN` ไม่ส่งข้อมูล admin audit (ทั้ง `bun test` และ `curl`) | ผ่าน |
| `admin` ดู admin audit | `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-admin` | `200` + `{"data":{"allowed":true}}` | `200` + `{"data":{"allowed":true}}` (ทั้ง `bun test` และ `curl`) | ผ่าน |

---

## 2. หลักฐาน Output จริงจาก Terminal

### 2.1 ผลรัน `bun test test/auth.test.ts` และ `bun run check`
```text
$ bun test test/auth.test.ts
bun test v1.4.4 (38afee6c8)

test/auth.test.ts:
✓ rejects a request without a session [8.89ms]
✓ rejects an unknown session [0.36ms]
✓ allows buyer products but denies admin audit [0.75ms]
✓ allows the seeded admin session to access admin audit [0.24ms]

 4 pass
 0 fail
 10 expect() calls
Ran 4 tests across 1 file. [66.00ms]

$ bun run check
$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ tsc --noEmit
$ bun test
bun test v1.4.4 (38afee6c8)

test/health.test.ts:
✓ health route > returns the validated health response [20.31ms]

test/catalog.test.ts:
✓ คืน fixture ทั้งหมดเมื่อไม่ส่ง available [9.40ms]
✓ กรอง available=true [0.97ms]
✓ กรอง available=false [0.33ms]
✓ ปฏิเสธ available=yes ด้วย error body ตามข้อเสนอ [0.63ms]

test/week2-product.test.ts:
✓ quantity 1 [0.18ms]
✓ quantity 2 [0.03ms]
✓ quantity 5 [0.03ms]
✓ zero quantity [0.04ms]
✓ quantity above five [0.04ms]
✓ fractional quantity [0.03ms]
✓ unavailable product [0.05ms]
✓ product remains unchanged [0.04ms]
✓ unavailable pen product [0.03ms]

test/auth.test.ts:
✓ rejects a request without a session [11.81ms]
✓ rejects an unknown session [7.27ms]
✓ allows buyer products but denies admin audit [1.25ms]
✓ allows the seeded admin session to access admin audit [0.31ms]

test/products.test.ts:
✓ Products CRUD API > ไม่มีข้อมูล → ได้ array ว่าง และอ่าน B02, A01 → ได้เรียง A01, B02 [86.28ms]
✓ Products CRUD API > เพิ่มข้อมูลถูกต้อง → ได้ 201 และอ่านข้อมูลที่เพิ่มกลับได้ [21.14ms]
✓ Products CRUD API > อ่าน id ที่ไม่มี → ได้ 404 [11.50ms]
✓ Products CRUD API > เพิ่ม code (sku) ซ้ำ → ได้ 409 และไม่เพิ่มแถวใหม่ [23.34ms]
✓ Products CRUD API > เพิ่ม code (sku) ว่างหรือมีแต่ช่องว่าง → ได้ 422 และไม่เพิ่มแถว [18.18ms]
✓ Products CRUD API > แก้ไขข้อมูลและลบข้อมูลที่มีอยู่ → ผลและข้อมูลตรง contract [43.66ms]
✓ rollback เมื่อเพิ่ม code ซ้ำ [3.62ms]

src/db/schema.test.ts:
✓ ข้อมูลถูกต้องบันทึกสำเร็จและ isActive เริ่มต้นเป็น true [11.85ms]
✓ code ซ้ำถูกปฏิเสธด้วย UNIQUE [2.94ms]
✓ name เป็น NULL ถูกปฏิเสธด้วย NOT NULL [2.20ms]
✓ id เป็น NULL ถูกปฏิเสธด้วย NOT NULL [1.70ms]

 29 pass
 0 fail
 68 expect() calls
Ran 29 tests across 6 files. [415.00ms]
```

### 2.2 ผลยิงทดสอบบน `Live Server (http://localhost:3000) ด้วย curl`
```
$ curl -i http://localhost:3000/api/v1/week7/demo/products
HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 14:40:00 GMT
Content-Length: 36

{"error":{"code":"UNAUTHENTICATED"}}

$ curl -i -H 'Cookie: demo_session=week7-test-buyer' http://localhost:3000/api/v1/week7/demo/products
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 14:40:00 GMT
Content-Length: 107

{"data":[{"id":"prod-201","code":"NB-01","name":"notebook"},{"id":"prod-202","code":"PN-02","name":"pen"}]}

$ curl -i -H 'Cookie: demo_session=week7-test-buyer' http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 403 Forbidden
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 14:40:00 GMT
Content-Length: 30

{"error":{"code":"FORBIDDEN"}}

$ curl -i -H 'Cookie: demo_session=week7-test-admin' http://localhost:3000/api/v1/week7/demo/admin/audit
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 14:43:01 GMT
Content-Length: 25

{"data":{"allowed":true}}
```
## 3. คำอธิบายรายบุคคล
- การทดสอบด้วย `authDemoRoutes.handle(Request)` ใน `test/auth.test.ts` เป็นการเรียกฟังก์ชันจัดการคำขอภายใน process ของ Bun โดยตรง เพื่อตรวจสอบตรรกะการอ่าน cookie ผ่าน `derive()` และการคัดกรองสิทธิ์ตามสถานะ `401`, `403`, `200` แต่ยังไม่สามารถยืนยันได้ว่าเซิร์ฟเวอร์เปิดรับการเชื่อมต่อผ่าน HTTP port (`3000`) จริงหรือไม่
- การเปิดเซิร์ฟเวอร์จริงและยิงทดสอบด้วย `curl` ช่วยยืนยันทั้งการเชื่อม route ใน `app.ts` การรับ-ส่ง HTTP header `Cookie` จริงผ่านเครือข่าย และการป้องกันไม่ให้ข้อมูล `admin audit` หลุดไปยังผู้ใช้บทบาท `buyer` หรือผู้ที่ไม่มี session