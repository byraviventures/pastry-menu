import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET(_req: NextRequest) {
  try {
    // 🔧 add await here
    const cookieStore = await cookies();
    const phoneCookie = cookieStore.get("userPhone");
    const phone = phoneCookie?.value?.trim();

    if (!phone) {
      // user not identified yet
      return NextResponse.json(
        { loggedIn: false, customer: null, lastFulfilment: null, orders: [] },
        { status: 200 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { phone },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          include: { items: true },
        },
      },
    });

    if (!customer) {
      return NextResponse.json(
        { loggedIn: false, customer: null, lastFulfilment: null, orders: [] },
        { status: 200 }
      );
    }

    const orders = customer.orders;

    const currentOrder =
      orders.find(
        (o) => o.status !== "COMPLETED" && o.status !== "CANCELLED"
      ) || null;

    const lastOrder = orders[0] ?? null;
    const source = lastOrder || currentOrder;

    let lastFulfilment: any = null;
    if (source) {
      lastFulfilment = {
        mode: source.fulfilmentMode,
        timeSlot: source.timeSlot,
        door: source.door,
        address1: source.addressLine1,
        address2: source.addressLine2,
        city: source.city,
        pin: source.pin,
        apartment: source.apartment,
      };
    }

    return NextResponse.json(
      {
        loggedIn: true,
        profile: {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          email: customer.email,
          createdAt: customer.createdAt,
        },
        currentOrder,
        lastOrders: orders,
        lastFulfilment,
        promos: [],
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("profile route error", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
