import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      customer,   // { name, phone, email }
      fulfilment, // { mode: 'pickup' | 'delivery', address1?, address2?, city?, pin? }
      payment,    // { method: 'online' | 'cod' }
      timeSlot,   // string
      cart,       // array of cart lines from frontend
      totals,     // { subtotal, discount, total, promoCode? }
    } = body;

    if (!customer?.name || !customer?.phone) {
      return NextResponse.json(
        { error: 'Missing customer name or phone' },
        { status: 400 }
      );
    }

    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // 1) Find or create customer
    const customerRecord = await prisma.customer.upsert({
      where: { phone: customer.phone },
      update: {
        name: customer.name,
        email: customer.email ?? undefined,
      },
      create: {
        name: customer.name,
        phone: customer.phone,
        email: customer.email ?? undefined,
      },
    });

    // 2) Create order + items in transaction
    const order = await prisma.order.create({
      data: {
        customerId: customerRecord.id,
        status: 'PENDING',
        fulfilmentMode: fulfilment.mode === 'pickup' ? 'PICKUP' : 'DELIVERY',
        timeSlot: timeSlot,
        paymentMethod: payment.method === 'online' ? 'ONLINE' : 'COD',
        paymentStatus: 'PENDING',

        addressLine1: fulfilment.address1 ?? null,
        addressLine2: fulfilment.address2 ?? null,
        city: fulfilment.city ?? null,
        pin: fulfilment.pin ?? null,

        subtotal: totals.subtotal,
        discount: totals.discount ?? 0,
        total: totals.total,
        promoCode: totals.promoCode ?? null,

        items: {
          create: cart.map((line: any) => ({
            productId: line.id,
            productName: line.name,
            variantLabel: line.variant?.label ?? null,
            addonsJson: JSON.stringify(line.addons || []),
            unitPrice: line.total,
            quantity: line.qty,
            lineTotal: line.total * line.qty,
          })),
        },
      },
      include: { items: true },
    });

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
