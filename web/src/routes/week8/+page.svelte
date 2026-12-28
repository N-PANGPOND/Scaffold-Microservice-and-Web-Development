<script lang="ts">
	import { products } from '../../lib/week8/mockCatalog';

	// 1. State เก็บค่าฟอร์ม (Cart / Form state)
	let productId = $state(products[0]?.productId ?? '');
	let quantity = $state('1');

	// 2. State เก็บสถานะหน้าจอ (UI status state)
	type Status = 'idle' | 'submitting' | 'success' | 'error';
	let status = $state<Status>('idle');
	let errorMessage = $state('');

	type OrderResult = {
		orderId: string;
		orderStatus: string;
		name: string;
		quantity: number;
		unitPriceSatang: number;
		totalPriceSatang: number;
	};
	let orderResult = $state<OrderResult | null>(null);

	function formatBaht(satang: number) {
		return (satang / 100).toLocaleString('th-TH', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();

		// กันกดซ้ำระหว่างกำลังส่ง
		if (status === 'submitting') return;

		errorMessage = '';
		orderResult = null;

		// 3. Client-side validation (ตรวจข้อมูลก่อนส่ง)
		if (!productId) {
			status = 'error';
			errorMessage = 'กรุณาเลือกสินค้า';
			return;
		}

		const trimmedQty = quantity.trim();
		const parsedQty = Number(trimmedQty);

		if (
			trimmedQty === '' ||
			!Number.isInteger(parsedQty) ||
			parsedQty < 1 ||
			parsedQty > 99
		) {
			status = 'error';
			errorMessage = 'กรุณาระบุจำนวนเป็นจำนวนเต็มตั้งแต่ 1 ถึง 99';
			return;
		}

		// 4. เริ่มส่ง request (Pending UI)
		status = 'submitting';

		try {
			const response = await fetch('/api/week8/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					productId,
					quantity: parsedQty
				})
			});

			// แยกกรณี HTTP error (422, 500) ออกจาก network error
			if (response.status === 422) {
				const errData = await response.json().catch(() => null);
				status = 'error';
				errorMessage =
					errData?.message ?? 'กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง';
				return;
			}

			if (!response.ok) {
				status = 'error';
				errorMessage = `เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (HTTP ${response.status}) กรุณาลองใหม่อีกครั้ง`;
				return;
			}

			// 5. ส่งสำเร็จ (201) -> แสดงสรุปจาก response
			orderResult = (await response.json()) as OrderResult;
			status = 'success';
		} catch {
			// กรณี network error (ไม่ได้รับ HTTP response)
			status = 'error';
			errorMessage =
				'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่';
		}
	}
</script>

<main class="mx-auto max-w-lg p-6">
	<h1 class="mb-4 text-2xl font-bold">สั่งซื้อสินค้า (Week 8)</h1>

	<form onsubmit={handleSubmit} novalidate class="space-y-4">
		<div>
			<label for="productId" class="mb-1 block font-medium">สินค้า</label>
			<select
				id="productId"
				bind:value={productId}
				disabled={status === 'submitting'}
				class="w-full rounded border px-3 py-2"
			>
				{#each products as p (p.productId)}
					<option value={p.productId}>
						{p.name} ({formatBaht(p.priceSatang)} บาท)
					</option>
				{/each}
			</select>
		</div>

		<div>
			<label for="quantity" class="mb-1 block font-medium">จำนวน (1–99)</label>
			<input
				id="quantity"
				type="text"
				inputmode="numeric"
				bind:value={quantity}
				disabled={status === 'submitting'}
				class="w-full rounded border px-3 py-2"
			/>
		</div>

		<button
			type="submit"
			disabled={status === 'submitting'}
			class="rounded bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-50"
		>
			{status === 'submitting' ? 'กำลังส่งคำสั่งซื้อ…' : 'ยืนยันสั่งซื้อ'}
		</button>
	</form>

	<!-- Live region สำหรับแจ้งสถานะและผลลัพธ์ -->
	<div class="mt-6">
		{#if status === 'submitting'}
			<p role="status" aria-live="polite" class="rounded border p-3">
				กำลังส่งคำสั่งซื้อ…
			</p>
		{:else if status === 'error'}
			<p role="alert" aria-live="assertive" class="rounded border border-red-500 p-3 text-red-700">
				ข้อผิดพลาด: {errorMessage}
			</p>
		{:else if status === 'success' && orderResult}
			<section
				role="status"
				aria-live="polite"
				class="rounded border border-green-600 p-4"
			>
				<h2 class="font-bold text-green-700">ส่งคำสั่งซื้อสำเร็จ</h2>
				<p>เลขคำสั่งซื้อ: {orderResult.orderId}</p>
				<p>สถานะ: {orderResult.orderStatus}</p>
				<p>สินค้า: {orderResult.name}</p>
				<p>จำนวน: {orderResult.quantity}</p>
				<p>ราคาต่อหน่วย: {formatBaht(orderResult.unitPriceSatang)} บาท</p>
				<p class="font-semibold">
					ยอดรวม: {formatBaht(orderResult.totalPriceSatang)} บาท
				</p>
			</section>
		{/if}
	</div>
</main>