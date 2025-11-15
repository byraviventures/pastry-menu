import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    console.log(
       'DB HOST AT RUNTIME:',
       process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).host : 'NO DATABASE_URL'
    );

    const {
      customer,   // { name, phone, email }
      fulfilment, // { mode, door?, address1?, address2?, city?, pin?, apartment? }
      payment,    // { method: 'online' | 'cod' }
      timeSlot,   // string
      cart,       // array of cart lines from frontend
      totals,     // { subtotal, discount, total, promoCode? }
    } = body;

    // --- basic guards ------------------------------------------------------
    if (!customer?.name || !customer?.phone) {
      return NextResponse.json(
        { error: 'Missing customer name or phone' },
        { status: 400 }
      );
    }

    if (!Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // --- 1) Find or create customer ----------------------------------------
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

    // --- 2) Create ORDER first (without items) -----------------------------
    const order = await prisma.order.create({
  data: {
    customerId: customerRecord.id,
    status: 'PENDING',
    fulfilmentMode: fulfilment.mode === 'pickup' ? 'PICKUP' : 'DELIVERY',
    timeSlot,
    paymentMethod: payment.method === 'online' ? 'ONLINE' : 'COD',
    paymentStatus: 'PENDING',

    door: fulfilment.door ?? null,
    addressLine1: fulfilment.address1 ?? null,
    addressLine2: fulfilment.address2 ?? null,
    city: fulfilment.city ?? null,
    pin: fulfilment.pin ?? null,
    apartment: fulfilment.apartment ?? null,

    subtotal: totals.subtotal,
    discount: totals.discount ?? 0,
    total: totals.total,
    promoCode: totals.promoCode ?? null,

    items: {
      create: cart.map((line: any) => ({
        productId: line.id,
        productName: line.name,
        variantLabel: line.variant?.label ?? null,
        addonsJson: JSON.stringify(
          (line.addons ?? []).map((a: any) => ({
            id: a.id,
            label: a.label,
            price: a.price,
          }))
        ),
        unitPrice: line.total,
        quantity: line.qty,
        lineTotal: line.total * line.qty,
      })),
    },
  },
});


    // --- 3) Create ORDER ITEMS referencing order.id ------------------------
    await prisma.orderItem.createMany({
      data: cart.map((line: any) => ({
        orderId: order.id,            // <– this links to the order

        productId: line.id,
        productName: line.name,
        variantLabel: line.variant?.label ?? null,

        // if addonsJson is a Json column, remove JSON.stringify
        addonsJson: JSON.stringify(
          (line.addons ?? []).map((a: any) => ({
            id: a.id,
            label: a.label,
            price: a.price,
          }))
        ),

        unitPrice: line.total,
        quantity: line.qty,
        lineTotal: line.total * line.qty,
      })),
    });

    // --- 4) Respond OK ------------------------------------------------------
    return NextResponse.json({ orderId: order.id }, { status: 201 });
  } catch (err: any) {
    console.error('Order create error:', err);

    const message =
      err?.message || 'Unknown error while creating order';

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
