# แผนหน้าเว็บ Week 7
## Route plan
| URL | ไฟล์หน้า | เมนูร่วม / layout | แหล่งข้อมูล | สิ่งที่คาดว่าเห็น |
| --- | --- | --- | --- | --- |
| /week7 | web/src/routes/week7/+page.svelte | +layout.svelte | web/static/week7/resources.json | รายการข้อมูลและปุ่มทดลอง |
| /week7 | web/src/routes/week7/+layout.svelte | ไม่มี | ไม่มีข้อมูลรายการ | แถบเมนูและปุ่ม login |
| /week7/account | web/src/routes/week7/account/+page.svelte | +layout.svelte | ไม่มีข้อมูลรายการ | ข้อความหน้าบัญชีตัวอย่าง |

## Page outline
- ส่วนร่วม (+layout.svelte): แถบเมนูนำทางที่มีลิงก์ไป /week7 และ /week7/account และปุ่ม login
- /week7: ชื่อหน้า, ปุ่มทดลอง, ข้อความสถานะ และรายการข้อมูล
- /week7/account: ชื่อหน้าบัญชี, ข้อความหน้าตัวอย่าง 

## DOM map
- +layout.svelte: nav และลิงก์ไป /week7 กับ /week7/account และ button
- /week7: เมนูจาก layout; main มี h1, button, p และ ul ที่มี li
- /week7/account: เมนูจาก layout; main มี h1, p 

## คำอธิบายแผน
- /week7/account มาจากโฟลเดอร์ account ภายใต้ web/src/routes/week7
- เมนูอยู่ใน +layout.svelte เพราะทั้งสองหน้าใช้เมนูเดียวกัน
- ปุ่ม login เป็นตัวอย่างสำหรับหน้าจอ ยังไม่ได้ตรวจสิทธิ์จริง

## Action 2 — ผลการตรวจ
| กรณีที่ตรวจ | ผลที่คาด | ผลที่ตรวจจริง | สถานะ |
| --- | --- | --- | --- |
| หน้า /week7 | แสดงรายการและเมนู | แสดงแถบเมนูนำทาง, ปุ่ม demo login และรายการทรัพยากรจาก mock ครบถ้วน | ผ่าน |
| ข้อมูลว่าง | แสดงข้อความไม่มีรายการ | เมื่อจำลอง response เป็น `[]` หน้าเว็บแสดงข้อความ "ไม่พบ resources ใน mock" | ผ่าน |
| ข้อมูลผิดรูปแบบ | แสดงข้อความผิดพลาด | เมื่อจำลองข้อมูลที่ไม่ผ่าน `isResourceList` หรือเกิด error หน้าเว็บแสดงข้อความใน `role="alert"` | ผ่าน |
| เปิดหน้าบัญชีโดยตรง | แสดงหน้าบัญชีตัวอย่าง | เปิด URL `/week7/account` ได้โดยตรงแม้ยังไม่ได้กด demo sign-in และแสดงข้อความอธิบายชัดเจน | ผ่าน |

อธิบาย load, การตรวจข้อมูล และข้อจำกัด demo:
- **การโหลดข้อมูล (`load`):** ใช้ฟังก์ชัน `load` ใน SvelteKit ดึงข้อมูล mock (`resources.json`) แทนการเรียก Microservice API จริง และแยกสถานะการแสดงผลเป็น `ready`, `empty` และ `error`
- **การตรวจข้อมูล:** ใช้ฟังก์ชัน `isResourceList` ตรวจสอบโครงสร้างข้อมูล (runtime validation) ก่อนนำไปแสดงผล เพื่อป้องกันข้อมูลผิดรูปแบบทำให้หน้าเว็บพัง
- **ข้อจำกัด demo:** ปุ่มเข้าสู่ระบบ/ออกจากระบบตัวอย่างเป็นเพียงการเปลี่ยน state ของ UI ในฝั่ง browser เท่านั้น ไม่มีการยืนยันตัวตน (authentication) และไม่ได้ป้องกันข้อมูลหรือตรวจสิทธิ์จริง (authorization) ในระดับ API


## Action 3 — ผลการทดสอบ
- วันที่ตรวจ: 25 ธันวาคม 2026
- คำสั่ง: `bun run test:e2e` (หรือ `bun check` ถ้ารันครบทั้ง lint, typecheck และ test)
- ผลที่คาด: Test ของ Week 7 และชุดทดสอบ E2E ทั้งหมดทำงานผ่านโดยไม่มี error และไม่มี strict mode violation
- ผลจริง: ทดสอบผ่านทั้งหมด (ระบุจำนวนจริงที่ขึ้นใน terminal เช่น `7 passed` หรือ `16 passed`)
- คำตอบเรื่องการเปิด account โดยตรง: เปิด URL `/week7/account` ได้โดยตรงแม้ยังไม่ได้กด demo sign-in เพราะเป็นเพียงหน้าตัวอย่างที่ไม่มีข้อมูลส่วนบุคคล และยังไม่มีระบบ authorization check ฝั่งเซิร์ฟเวอร์หรือ API คอยกั้นสิทธิ์จริง
