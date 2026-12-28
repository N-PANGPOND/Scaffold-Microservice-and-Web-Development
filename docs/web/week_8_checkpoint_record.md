# Week 8 Checkpoint Record

- ชื่อผู้เรียน: ปอน สุธีกานต์
- Branch: week8_web
- สภาพแวดล้อม: Bun, SvelteKit, Vite v8.3.3, ESLint, svelte-check, Playwright (chromium) — Preview Server: `http://127.0.0.1:4173/` (โฟลเดอร์ `web/`)
- วันที่ตรวจ: 2026-12-27

## คำสั่งและผลที่รันจริง
- คำสั่ง:
  - `bun run test:e2e -- e2e/week8-order-flow.spec.ts`
  - `bun run check` (`eslint . && svelte-kit sync && svelte-check --tsconfig ./tsconfig.json && bun run test:e2e`)
- Output จริง:
```text
Running 6 tests using 2 workers

  ✓  1 [chromium] › e2e/week8-order-flow.spec.ts:48:2 › Week 8 Order Flow › 2. จำนวนไม่ถูกต้อง (ว่าง, 0, 100, ทศนิยม 1.5) แจ้งเตือนและไม่ส่ง request (711ms)
  ✓  2 [chromium] › e2e/week8-order-flow.spec.ts:7:2 › Week 8 Order Flow › 1. ส่งข้อมูลถูกต้อง (ขอบเขต 1, ปกติ 2, ขอบเขต 99) แสดง pending และสรุปคำสั่งซื้อ (201) (1.6s)
  ✓  3 [chromium] › e2e/week8-order-flow.spec.ts:72:2 › Week 8 Order Flow › 3. ส่งข้อมูลผิดไปยัง endpoint โดยตรง ได้รับ HTTP 422 (74ms)
  ✓  4 [chromium] › e2e/week8-order-flow.spec.ts:92:2 › Week 8 Order Flow › 4. ระหว่างรอ response ปิดปุ่มส่งและไม่ส่ง request ซ้ำ (394ms)
  ✓  5 [chromium] › e2e/week8-order-flow.spec.ts:132:2 › Week 8 Order Flow › 5. HTTP 500 แจ้ง server error และเก็บค่าที่กรอกไว้ (359ms)
  ✓  6 [chromium] › e2e/week8-order-flow.spec.ts:155:2 › Week 8 Order Flow › 6. Network error แจ้งเชื่อมต่อไม่ได้และเปิดให้ลองส่งใหม่ได้ (370ms)

  6 passed (4.7s)

$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ svelte-kit sync && svelte-check --tsconfig ./tsconfig.json
svelte-check found 0 errors and 0 warnings
$ bun run test:e2e
$ bun run build && playwright test
✓ built in 475ms (server) / 397ms (client)
28 passed (7.4s)
```

## ผลการทดสอบ
| กรณี | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| 1. ข้อมูลถูกต้อง (1, 2, 99) | แสดง pending ระหว่างรอ และแสดงสรุปคำสั่งซื้อจาก response (HTTP 201) | แสดง “กำลังส่งคำสั่งซื้อ…”, ปิดปุ่มชั่วคราว และแสดง `MOCK-001`, `notebook`, จำนวน, ยอดรวม `258.00 บาท` ครบทั้งขอบเขต 1, 2, 99 (1.6s) | ผ่าน |
| 2. จำนวนไม่ถูกต้อง (ว่าง, 0, 100, 1.5) | แจ้งให้ระบุจำนวนเต็ม 1–99 และไม่ส่ง request | แสดง `role="alert"` ข้อความ “กรุณาระบุจำนวนเป็นจำนวนเต็มตั้งแต่ 1 ถึง 99” และ `requestCount === 0` (711ms) | ผ่าน |
| 3. ส่งข้อมูลผิดไปยัง endpoint โดยตรง | Web mock ตอบ HTTP 422 | ส่ง `productId: "999"`, `quantity: 0`, `quantity: 1.5` ไปที่ `POST /api/week8/orders` ได้รับ HTTP 422 ทั้งหมด (74ms) | ผ่าน |
| 4. ระหว่างรอ response (Pending) | ปิดปุ่มส่งชั่วคราวและไม่ส่ง request ซ้ำ | ปุ่มถูก `disabled`, แสดง “กำลังส่งคำสั่งซื้อ…”, และ `requestCount === 1` ทั้งระหว่างรอและหลังปล่อย response (394ms) | ผ่าน |
| 5. HTTP 500 | แจ้ง server error และเก็บค่าที่กรอกไว้ | จำลองด้วย `route.fulfill({ status: 500 })` หน้าเว็บแจ้ง “เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (HTTP 500)” และยังคงค่าสินค้า `002` จำนวน `3` ไว้ (359ms) | ผ่าน |
| 6. Network error | แจ้งเชื่อมต่อไม่ได้และเปิดให้ลองส่งใหม่ได้ | จำลองด้วย `route.abort()` หน้าเว็บแจ้ง “ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้”, คงค่าสินค้า `003` จำนวน `4` และปุ่มกลับมาใช้งานได้ (370ms) | ผ่าน |

## ตรวจความเข้าใจรายบุคคล
- กรณีสำเร็จ พร้อมชี้ code/test:
  - ใน `web/src/routes/week8/+page.svelte` ฟังก์ชัน `handleSubmit` ตรวจข้อมูลก่อนส่ง เปลี่ยน `status = 'submitting'` เพื่อแสดง pending และยิง `POST /api/week8/orders` ด้วย `{ productId, quantity }`
  - ใน `web/src/routes/api/week8/orders/+server.ts` ค้นหา `productId` จาก `mockCatalog.ts` คำนวณ `totalPriceSatang = product.priceSatang * quantity` แล้วตอบกลับ HTTP `201`
  - ตรวจด้วย test ข้อ 1 และข้อ 4 ใน `web/e2e/week8-order-flow.spec.ts`
- กรณีผิดพลาด พร้อมชี้ code/test:
  - **Client-side:** ใน `+page.svelte` ใช้ `novalidate` และตรวจ `trimmedQty === '' || !Number.isInteger(parsedQty) || parsedQty < 1 || parsedQty > 99` ถ้าไม่ผ่านจะตั้ง `status = 'error'` แสดง `role="alert"` และไม่เรียก `fetch` (ตรวจด้วย test ข้อ 2)
  - **Server-side (HTTP 422):** ใน `+server.ts` ตรวจชนิดข้อมูลและหา `productId` ไม่เจอจะตอบ `422` เพื่อกันการยิง API โดยตรงไม่ผ่านฟอร์ม (ตรวจด้วย test ข้อ 3)
  - **HTTP 500 / Network error:** ใน `+page.svelte` แยก `!response.ok` ออกจาก `catch` ของ `fetch` และไม่ล้าง state `productId` / `quantity` เพื่อให้ผู้ใช้แก้หรือส่งซ้ำได้ทันที (ตรวจด้วย test ข้อ 5 และข้อ 6)
- Feedback และสิ่งที่ต้องตรวจซ้ำ:
  - ทุกเทสต์และ `bun run check` ผ่านทั้งหมด (0 errors, 0 warnings) — สิ่งที่ต้องเติมก่อนส่งคือ ชื่อผู้เรียน, ชื่อ Branch และตรวจสอบภาพ checklist `act-3_ชื่อเล่น_เลขที่.webp`

## ข้อจำกัด
- เป็นการทดสอบร่วมกับ **Web mock** (`web/src/routes/api/week8/orders/+server.ts`) ที่อ่านข้อมูลจำลองจาก `web/src/lib/week8/mockCatalog.ts` เท่านั้น ยังไม่ใช่การทดสอบ Microservice integration หรือฐานข้อมูลจริง (ไม่มีการบันทึกคำสั่งซื้อถาวรหรือตัดสต็อก)