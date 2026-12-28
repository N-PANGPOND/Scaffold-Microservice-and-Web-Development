import type { RequestHandler } from './$types';
import { products } from '../../../../lib/week8/mockCatalog';

export const POST: RequestHandler = async ({ request }) => {
	let body: { productId?: unknown; quantity?: unknown };

	try {
		body = await request.json();
	} catch {
		return Response.json({ message: 'Invalid JSON' }, { status: 400 });
	}

	const { productId, quantity } = body;
	const product = products.find((p) => p.productId === productId);

	if (
		typeof productId !== 'string' ||
		typeof quantity !== 'number' ||
		!Number.isInteger(quantity) ||
		quantity < 1 ||
		quantity > 99
	) {
		return Response.json(
			{ message: 'กรุณาตรวจสอบสินค้าและจำนวน (จำนวนเต็ม 1–99)' },
			{ status: 422 }
		);
	}

	if (!product) {
		return Response.json({ message: 'ไม่พบสินค้าที่ระบุ' }, { status: 422 });
	}

	return Response.json(
		{
			orderId: 'MOCK-001',
			orderStatus: 'CREATED',
			name: product.name,
			quantity,
			unitPriceSatang: product.priceSatang,
			totalPriceSatang: product.priceSatang * quantity
		},
		{ status: 201 }
	);
};