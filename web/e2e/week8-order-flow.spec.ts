import { test, expect } from '@playwright/test';

const PAGE_URL = '/week8';
const API_URL = '/api/week8/orders';

test.describe('Week 8 Order Flow', () => {
	test('1. ส่งข้อมูลถูกต้อง (ขอบเขต 1, ปกติ 2, ขอบเขต 99) แสดง pending และสรุปคำสั่งซื้อ (201)', async ({
		page
	}) => {
		// หน่วง response เล็กน้อยเพื่อให้ทันตรวจสถานะ pending
		await page.route(`**${API_URL}`, async (route) => {
			await new Promise((r) => setTimeout(r, 200));
			await route.continue();
		});

		await page.goto(PAGE_URL);
		const productSelect = page.getByLabel('สินค้า');
		const qtyInput = page.getByLabel('จำนวน (1–99)');
		const submitBtn = page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' });

		// เลือก notebook (productId: "001", ราคา 129.00 บาท) จำนวน 2 -> ยอดรวม 258.00 บาท
		await productSelect.selectOption('001');
		await qtyInput.fill('2');
		await submitBtn.click();

		// ตรวจ pending state และปุ่มถูกปิด
		await expect(page.getByRole('status')).toContainText('กำลังส่งคำสั่งซื้อ…');
		await expect(page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ…' })).toBeDisabled();

		// ตรวจผลสำเร็จจาก response (201)
		const statusRegion = page.getByRole('status');
		await expect(statusRegion).toContainText('ส่งคำสั่งซื้อสำเร็จ');
		await expect(statusRegion).toContainText('MOCK-001');
		await expect(statusRegion).toContainText('notebook');
		await expect(statusRegion).toContainText('จำนวน: 2');
		await expect(statusRegion).toContainText('258.00 บาท');
		await expect(submitBtn).toBeEnabled();

		// ทดสอบขอบเขตต่ำสุด (1) และสูงสุด (99)
		for (const boundaryQty of ['1', '99']) {
			await qtyInput.fill(boundaryQty);
			await submitBtn.click();
			await expect(page.getByRole('status')).toContainText('ส่งคำสั่งซื้อสำเร็จ');
			await expect(page.getByRole('status')).toContainText(`จำนวน: ${boundaryQty}`);
		}
	});

	test('2. จำนวนไม่ถูกต้อง (ว่าง, 0, 100, ทศนิยม 1.5) แจ้งเตือนและไม่ส่ง request', async ({
		page
	}) => {
		let requestCount = 0;
		await page.route(`**${API_URL}`, async (route) => {
			requestCount++;
			await route.continue();
		});

		await page.goto(PAGE_URL);
		const qtyInput = page.getByLabel('จำนวน (1–99)');
		const submitBtn = page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' });

		for (const invalidQty of ['', '0', '100', '1.5']) {
			await qtyInput.fill(invalidQty);
			await submitBtn.click();

			await expect(page.getByRole('alert')).toContainText(
				'กรุณาระบุจำนวนเป็นจำนวนเต็มตั้งแต่ 1 ถึง 99'
			);
			expect(requestCount).toBe(0);
		}
	});

	test('3. ส่งข้อมูลผิดไปยัง endpoint โดยตรง ได้รับ HTTP 422', async ({ request }) => {
		// สินค้าที่ไม่รู้จัก
		const resUnknownProduct = await request.post(API_URL, {
			data: { productId: '999', quantity: 1 }
		});
		expect(resUnknownProduct.status()).toBe(422);

		// จำนวนผิดช่วง (0)
		const resInvalidQty = await request.post(API_URL, {
			data: { productId: '001', quantity: 0 }
		});
		expect(resInvalidQty.status()).toBe(422);

		// จำนวนเป็นทศนิยม
		const resFloatQty = await request.post(API_URL, {
			data: { productId: '001', quantity: 1.5 }
		});
		expect(resFloatQty.status()).toBe(422);
	});

	test('4. ระหว่างรอ response ปิดปุ่มส่งและไม่ส่ง request ซ้ำ', async ({ page }) => {
		let requestCount = 0;
		let releaseResponse!: () => void;
		const waitGate = new Promise<void>((resolve) => {
			releaseResponse = resolve;
		});

		await page.route(`**${API_URL}`, async (route) => {
			requestCount++;
			await waitGate;
			await route.fulfill({
				status: 201,
				contentType: 'application/json',
				body: JSON.stringify({
					orderId: 'MOCK-001',
					orderStatus: 'CREATED',
					name: 'notebook',
					quantity: 2,
					unitPriceSatang: 12900,
					totalPriceSatang: 25800
				})
			});
		});

		await page.goto(PAGE_URL);
		await page.getByLabel('สินค้า').selectOption('001');
		await page.getByLabel('จำนวน (1–99)').fill('2');
		await page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' }).click();

		await expect(page.getByRole('status')).toContainText('กำลังส่งคำสั่งซื้อ…');
		await expect(page.getByRole('button', { name: 'กำลังส่งคำสั่งซื้อ…' })).toBeDisabled();
		expect(requestCount).toBe(1);

		// ปล่อย response ให้จบ
		releaseResponse();
		await expect(page.getByRole('status')).toContainText('ส่งคำสั่งซื้อสำเร็จ');
		await expect(page.getByRole('status')).toContainText('258.00 บาท');
		expect(requestCount).toBe(1);
	});

	test('5. HTTP 500 แจ้ง server error และเก็บค่าที่กรอกไว้', async ({ page }) => {
		await page.route(`**${API_URL}`, async (route) => {
			await route.fulfill({
				status: 500,
				contentType: 'application/json',
				body: JSON.stringify({ message: 'Internal Server Error' })
			});
		});

		await page.goto(PAGE_URL);
		const productSelect = page.getByLabel('สินค้า');
		const qtyInput = page.getByLabel('จำนวน (1–99)');

		await productSelect.selectOption('002');
		await qtyInput.fill('3');
		await page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' }).click();

		await expect(page.getByRole('alert')).toContainText('เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (HTTP 500)');
		await expect(productSelect).toHaveValue('002');
		await expect(qtyInput).toHaveValue('3');
		await expect(page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' })).toBeEnabled();
	});

	test('6. Network error แจ้งเชื่อมต่อไม่ได้และเปิดให้ลองส่งใหม่ได้', async ({ page }) => {
		await page.route(`**${API_URL}`, async (route) => {
			await route.abort();
		});

		await page.goto(PAGE_URL);
		const productSelect = page.getByLabel('สินค้า');
		const qtyInput = page.getByLabel('จำนวน (1–99)');

		await productSelect.selectOption('003');
		await qtyInput.fill('4');
		await page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' }).click();

		await expect(page.getByRole('alert')).toContainText('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
		await expect(productSelect).toHaveValue('003');
		await expect(qtyInput).toHaveValue('4');
		await expect(page.getByRole('button', { name: 'ยืนยันสั่งซื้อ' })).toBeEnabled();
	});
});