import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      customer,   // { name, phone, email }
      fulfilment, // { mode, door?, address1?, address2?, city?, pin?, apartment? }
      payment,    // { method: 'online' | 'cod' }
      timeSlot,   // string
      cart,       // array of cart lines
      totals,     // { subtotal, discount, total, promoCode? }
    } = body;

    // --- basic guards ------------------------------------------------------
    if (!customer?.name || !customer?.phone) {
      return NextResponse.json(
        { error: "Missing customer name or phone" },
        { status: 400 }
      );
    }

    if (!Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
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

    // map fulfilment + payment from frontend strings to enums
    const fulfilmentMode =
      fulfilment.mode === "pickup"
        ? "PICKUP"
        : fulfilment.mode === "olympia"
        ? "OLYMPIA"
        : "DELIVERY";

    const paymentMethod =
      payment.method === "online" ? "ONLINE" : "COD";

    // --- 2) Create ORDER (no nested items here) ----------------------------
    const order = await prisma.order.create({
      data: {
        customerId: customerRecord.id,
        status: "PENDING",
        fulfilmentMode, // use the mapped enum value
        timeSlot,
        paymentMethod,
        paymentStatus: "PENDING",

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
      },
    });

    // --- 3) Create ORDER ITEMS exactly once --------------------------------
    await prisma.orderItem.createMany({
      data: cart.map((line: any) => ({
        orderId: order.id,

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

        unitPrice: line.total,            // price for ONE unit with addons/variant
        quantity: line.qty,
        lineTotal: line.total * line.qty, // computed once
      })),
    });

    // --- 4) Build response & SET COOKIE here -------------------------------
    const phone = customer.phone?.trim();
    const res = NextResponse.json({ orderId: order.id }, { status: 201 });

    if (phone) {
      res.cookies.set("userPhone", phone, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365, // 1 year
      });
    }

    return res;
  } catch (err: any) {
    console.error("Order create error:", err);
    const message = err?.message || "Unknown error while creating order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
