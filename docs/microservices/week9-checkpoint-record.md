# Week 9 checkpoint
- Branch: week9-microservice
- OS / runtime version: Linux (WSL) / Bun v1.4.4
- Working directory และคำสั่งที่ใช้:
  - `microservices/`: `bun services/catalog/src/index.ts`, `bun services/orders/src/index.ts`, `curl -i http://localhost:3101/health`, `curl -i http://localhost:3102/health`, `bun check`, `bunx --bun drizzle-kit migrate --config=services/catalog/drizzle.config.ts`, `bunx --bun drizzle-kit migrate --config=services/orders/drizzle.config.ts`
  - repository root: `git status --short`, `git diff --check`
- ผู้ตรวจ / วันที่: นาย สุธีกานต์ จันทร์เกิด / 2027-01-03

## ผลตรวจร่วม
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :--- |
| Catalog health | HTTP 200 และชื่อ Catalog | `HTTP/1.1 200 OK` `{"status":"ok","service":"catalog","database":"services/catalog/data/catalog.sqlite"}` | ผ่าน |
| Order health | HTTP 200 และชื่อ Order | `HTTP/1.1 200 OK` `{"status":"ok","service":"orders","database":"services/orders/data/orders.sqlite"}` | ผ่าน |
| migration / check | ตรวจ output จริง | `bun check` ผ่าน (`eslint`, `tsc --noEmit`, `bun test`: 38 pass / 0 fail) และ `bunx --bun drizzle-kit migrate` ของทั้ง Catalog และ Orders สำเร็จไม่มี error | ผ่าน |
| ขอบเขต DB / imports | ไม่เข้าถึงข้าม Service โดยตรง | แยก `catalog.sqlite` และ `orders.sqlite`, ลบ import ข้าม Service และไม่ผูก FK ข้ามฐานข้อมูลใน `orders/src/db/schema.ts` แล้ว | ผ่าน |
| Git status / diff | เฉพาะไฟล์ใน scope; ไม่ stage SQLite ทดสอบ | `git diff --check` ไม่แจ้งปัญหาช่องว่าง; `git status --short` พบไฟล์ใน scope (`bun.lock`, `package.json`, `microservices/tsconfig.json`, `docs/microservices/`, `microservices/services/`) และไม่มีไฟล์ `.sqlite` ถูก stage | ผ่าน |

- ข้อผิดพลาดหรือสิ่งที่ยังไม่ได้ตรวจ:
  - endpoint สำหรับสั่งซื้อ และการสื่อสารข้าม Service ระหว่าง Order กับ Catalog (อยู่นอกขอบเขต Week 9)
- แนวทางแก้และผลตรวจซ้ำ:
  - แก้ `tsconfig.json` เพิ่ม `"services/**/*.ts"` ใน `"include"` เพื่อให้ TypeScript รู้จัก `bun:sqlite`
  - แก้ `orders/src/db/schema.ts` เอา import ข้าม Service และ `.references(() => products.id)` ออก
  - เพิ่ม `service` และ `database` ใน response ของ `/health` และตั้ง HTTP status เป็น `503` กรณี DB ไม่พร้อม
  - รัน `drizzle-kit migrate` ด้วย `bunx --bun` เพื่อให้ migrate ผ่านโดยไม่มี error

## คำตอบรายบุคคล
- ชื่อผู้เรียน: นาย สุธีกานต์ จันทร์เกิด 13
- คำถาม / คำตอบด้วยตนเอง:
  - **Action 1 — ทำไม Order จึงเก็บชื่อและราคาสินค้า ณ เวลาสั่งซื้อ?**
    เพื่อเป็น snapshot กรณีชื่อหรือราคาเปลี่ยนในอนาคต ข้อมูลในคำสั่งซื้อเดิมจะได้ไม่เปลี่ยนตาม
  - **Action 2 — หาก Order นำ schema สินค้าของ Catalog มาใช้โดยตรง จะกระทบขอบเขตข้อมูลอย่างไร?**
    จะขัดกับหลัก data ownership ที่แต่ละ Service ต้องดูแลและจัดการข้อมูลของตัวเอง ทำให้สอง Service ผูกติดกัน
  - **Action 3 — health check ตอบ 200 บอกอะไรได้ และยังไม่พิสูจน์อะไร?**
    บอกได้ว่า process ของ Service ทำงานอยู่และเปิดฐานข้อมูลของตัวเองได้ แต่ยังไม่พิสูจน์ว่าการสร้างคำสั่งซื้อหรือการสื่อสารข้าม Service ทำงานได้